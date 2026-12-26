// Optional PlayStation / Xbox controller support (standard Gamepad API mapping).
// Adapted from AllanLotta/bo1-zombies-coop/src/input/gamepad.js for Dead Tide.
// Completely passive when no controller is connected: never intercepts mouse or keyboard input.

/** Standard Gamepad API button indices (PlayStation names; Xbox: cross=A, circle=B, square=X, triangle=Y). */
export const BUTTON = {
  cross: 0,
  circle: 1,
  square: 2,
  triangle: 3,
  l1: 4,
  r1: 5,
  l2: 6,
  r2: 7,
  share: 8,
  options: 9,
  l3: 10,
  r3: 11,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
};

/** View turn speed (pixels of equivalent mouse motion per second at full tilt) per aim level. */
export const AIM_SPEEDS = [400, 600, 800, 1000, 1250, 1500, 1800, 2100, 2500, 3000];

const MOVE_DEADZONE = 0.16;
const LOOK_DEADZONE = 0.12;
const TRIGGER_THRESHOLD = 0.35;
const PRONE_HOLD_MS = 350;
const AIM_CURVE = 1.6;
const SPRINT_RELEASE_MAGNITUDE = 0.3;

const DPAD_SLOTS = [
  [BUTTON.up, 1],
  [BUTTON.down, 2],
  [BUTTON.left, 3],
  [BUTTON.right, 4],
];

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

/** Radial deadzone with smooth rescaling so motion starts cleanly at the deadzone edge. */
export function readStick(pad, xAxis, yAxis, deadzone = MOVE_DEADZONE) {
  const x = pad?.axes?.[xAxis] ?? 0;
  const y = pad?.axes?.[yAxis] ?? 0;
  const magnitude = Math.hypot(x, y);
  if (magnitude < deadzone) return [0, 0];
  const scaled = Math.min(1, (magnitude - deadzone) / (1 - deadzone));
  return [(x / magnitude) * scaled, (y / magnitude) * scaled];
}

function findConnectedPad() {
  if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return null;
  const pads = [...(navigator.getGamepads() ?? [])].filter((pad) => pad?.connected);
  return pads.find((pad) => pad.mapping === "standard") ?? pads[0] ?? null;
}

/**
 * Optional gamepad reader that emits mouse-compatible look deltas, analog movement,
 * and discrete action events without ever interfering when no pad is connected.
 */
export class GamepadInput {
  constructor({
    onLook = null,
    onMove = null,
    onAction = null,
    onWeaponSwitch = null,
    onSlot = null,
    aimLevel = 4,
    enabled = true,
  } = {}) {
    this.onLook = onLook;
    this.onMove = onMove;
    this.onAction = onAction;
    this.onWeaponSwitch = onWeaponSwitch;
    this.onSlot = onSlot;
    this.aimLevel = clamp(Math.round(aimLevel), 0, AIM_SPEEDS.length - 1);
    this.enabled = Boolean(enabled);

    this.status = "none"; // "none" | "disabled" | "active"
    this.name = "";
    this.previous = [];
    this.held = new Set();
    this.sprinting = false;
    this.circleDownAt = 0;
    this.wentProne = false;
    this.lookRemainder = [0, 0];
    this.lastFrame = 0;
    this.rafId = 0;
    this.running = false;
    this._onBlur = () => this.releaseAll();
  }

  start() {
    if (this.running || typeof requestAnimationFrame !== "function") return;
    this.running = true;
    this.lastFrame = 0;
    const frame = (time) => {
      if (!this.running) return;
      const dt = this.lastFrame ? Math.min(0.1, Math.max(0, (time - this.lastFrame) / 1000)) : 0;
      this.lastFrame = time;
      this.poll(dt);
      this.rafId = requestAnimationFrame(frame);
    };
    this.rafId = requestAnimationFrame(frame);
    if (typeof addEventListener === "function") addEventListener("blur", this._onBlur);
  }

  stop() {
    this.running = false;
    if (this.rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.lastFrame = 0;
    if (typeof removeEventListener === "function") removeEventListener("blur", this._onBlur);
    this.releaseAll();
  }

  setAimLevel(level) {
    this.aimLevel = clamp(Math.round(level), 0, AIM_SPEEDS.length - 1);
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    if (!this.enabled) {
      this.releaseAll();
      this.status = "disabled";
    }
  }

  getStatus() {
    return {
      status: this.status,
      connected: this.status === "active",
      name: this.name,
      aimLevel: this.aimLevel,
      enabled: this.enabled,
      sprinting: this.sprinting,
    };
  }

  /**
   * Poll once using `dt` seconds.
   * Returns `null` when disabled or no controller is connected so callers skip any gamepad handling.
   */
  poll(dt = 0) {
    if (!this.enabled) {
      if (this.status !== "disabled") this.releaseAll();
      this.status = "disabled";
      return null;
    }

    const pad = findConnectedPad();
    if (!pad) {
      if (this.status === "active") this.releaseAll();
      this.status = "none";
      this.name = "";
      return null;
    }

    this.status = "active";
    this.name = pad.id || "Gamepad";

    const down = (pad.buttons ?? []).map((button, i) =>
      i === BUTTON.l2 || i === BUTTON.r2 ? (button?.value ?? 0) > TRIGGER_THRESHOLD : Boolean(button?.pressed)
    );
    const pressed = (i) => Boolean(down[i] && !this.previous[i]);
    const released = (i) => Boolean(!down[i] && this.previous[i]);

    const emitAction = (action, isDown, extra) => {
      if (isDown) this.held.add(action);
      else this.held.delete(action);
      this.onAction?.(action, isDown, extra);
    };

    // Held combat/movement buttons.
    const heldMap = [
      [BUTTON.r2, "fire"],
      [BUTTON.l2, "aim"],
      [BUTTON.cross, "jump"],
      [BUTTON.square, "reload"],
      [BUTTON.l1, "special"],
      [BUTTON.r1, "grenade"],
      [BUTTON.r3, "melee"],
      [BUTTON.share, "scores"],
    ];
    for (const [btn, action] of heldMap) {
      if (pressed(btn)) emitAction(action, true);
      if (released(btn)) emitAction(action, false);
    }

    if (pressed(BUTTON.triangle)) this.onWeaponSwitch?.(1);
    if (pressed(BUTTON.options)) this.onAction?.("pause", true);

    for (const [btn, slot] of DPAD_SLOTS) {
      if (pressed(btn)) this.onSlot?.(slot);
    }

    // Circle / B: tap to crouch, hold to prone.
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (pressed(BUTTON.circle)) {
      this.circleDownAt = now;
      this.wentProne = false;
    }
    if (down[BUTTON.circle] && !this.wentProne && now - this.circleDownAt > PRONE_HOLD_MS) {
      this.wentProne = true;
      this.onAction?.("prone", true);
    }
    if (released(BUTTON.circle) && !this.wentProne) {
      this.onAction?.("crouch", true);
    }

    // Left stick analog movement.
    const [mx, my] = readStick(pad, 0, 1, MOVE_DEADZONE);
    const move = {
      x: mx,
      y: my,
      forward: Math.max(0, -my),
      back: Math.max(0, my),
      left: Math.max(0, -mx),
      right: Math.max(0, mx),
    };

    // L3 toggles sprint until left stick returns near center.
    if (pressed(BUTTON.l3) && !this.sprinting) {
      this.sprinting = true;
      emitAction("sprint", true);
    } else if (this.sprinting && Math.hypot(mx, my) < SPRINT_RELEASE_MAGNITUDE) {
      this.sprinting = false;
      emitAction("sprint", false);
    }
    this.onMove?.(move);

    // Right stick look with aim curve exponent, halved while aiming down sights (L2).
    const [lx, ly] = readStick(pad, 2, 3, LOOK_DEADZONE);
    const tilt = Math.hypot(lx, ly);
    let lookDx = 0;
    let lookDy = 0;
    if (tilt > 0 && dt > 0) {
      const adsScale = down[BUTTON.l2] ? 0.5 : 1;
      const speed = ((AIM_SPEEDS[this.aimLevel] * tilt ** AIM_CURVE) / tilt) * adsScale;
      this.lookRemainder[0] += lx * speed * dt;
      this.lookRemainder[1] += ly * speed * dt;
      lookDx = Math.trunc(this.lookRemainder[0]);
      lookDy = Math.trunc(this.lookRemainder[1]);
      this.lookRemainder[0] -= lookDx;
      this.lookRemainder[1] -= lookDy;
      if (lookDx || lookDy) this.onLook?.(lookDx, lookDy);
    }

    this.previous = down;

    return {
      connected: true,
      active: true,
      name: this.name,
      move,
      look: { dx: lookDx, dy: lookDy, rawX: lx, rawY: ly },
      sprint: this.sprinting,
      fire: Boolean(down[BUTTON.r2]),
      aim: Boolean(down[BUTTON.l2]),
      jump: Boolean(down[BUTTON.cross]),
      reload: Boolean(down[BUTTON.square]),
      buttons: down,
    };
  }

  releaseAll() {
    for (const action of [...this.held]) {
      this.held.delete(action);
      this.onAction?.(action, false);
    }
    if (this.sprinting) {
      this.sprinting = false;
      this.onAction?.("sprint", false);
    }
    this.onMove?.({ x: 0, y: 0, forward: 0, back: 0, left: 0, right: 0 });
    this.previous = [];
    this.lookRemainder = [0, 0];
    this.wentProne = false;
  }
}

/** Convenience factory matching Dead Tide's module conventions. */
export function createGamepadInput(options = {}) {
  return new GamepadInput(options);
}
