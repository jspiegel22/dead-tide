// Classic Black Ops 1 Zombies HUD overlay for Dead Tide.
// Isolated in a Shadow DOM with pointer-events: none so it never fights existing CSS
// or blocks mouse aiming. Safe no-op stub when imported/called in Node.

export const BO1_HUD_STYLE = `
:host {
  all: initial;
  position: fixed;
  inset: 0;
  z-index: 2147482000;
  pointer-events: none;
  user-select: none;
  font-family: "Trebuchet MS", "Arial Narrow", system-ui, -apple-system, sans-serif;
  color: #f3ece0;
}
:host([hidden]) { display: none !important; }
* { box-sizing: border-box; pointer-events: none; }

.hud {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

/* --- Center-upper announcement banner --- */
.banner-wrap {
  position: absolute;
  top: 15%;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
}
.banner {
  display: inline-block;
  padding: 6px 22px;
  font-size: 28px;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #ffd966;
  text-shadow:
    0 2px 0 rgba(0, 0, 0, 0.9),
    0 0 18px currentColor,
    0 0 32px rgba(0, 0, 0, 0.65);
  opacity: 0;
  transform: scale(0.92);
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.banner.show {
  opacity: 1;
  transform: scale(1);
}

/* --- Bottom-left chalk round counter --- */
.round-box {
  position: absolute;
  left: 26px;
  bottom: 22px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.85));
}
.round-box.pulse {
  animation: bo1RoundPulse 0.75s ease-out;
}
@keyframes bo1RoundPulse {
  0% { transform: scale(1.22); filter: drop-shadow(0 0 18px rgba(255, 62, 42, 0.95)); }
  100% { transform: scale(1); filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.85)); }
}
.round-tallies {
  display: flex;
  align-items: center;
  height: 76px;
}
.round-tallies svg {
  display: block;
  overflow: visible;
}
.round-num {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 74px;
  font-weight: 900;
  line-height: 0.92;
  letter-spacing: -0.03em;
  color: #c91e1a;
  text-shadow:
    0 0 14px rgba(185, 22, 18, 0.65),
    0 2px 0 rgba(48, 4, 4, 0.95),
    -1px -1px 0 rgba(255, 110, 90, 0.35),
    0 4px 12px rgba(0, 0, 0, 0.85);
}
.round-label {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: rgba(214, 92, 82, 0.78);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.9);
  padding-left: 2px;
}

/* --- Bottom-center active power-up badges --- */
.powerups {
  position: absolute;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  display: flex;
  align-items: flex-end;
  gap: 10px;
}
.pu-badge {
  position: relative;
  min-width: 112px;
  padding: 6px 10px 8px;
  border-radius: 6px;
  background: linear-gradient(180deg, rgba(22, 19, 17, 0.88), rgba(10, 9, 8, 0.94));
  border: 1px solid var(--pu-color, #ffd54f);
  box-shadow: 0 0 14px color-mix(in srgb, var(--pu-color, #ffd54f) 38%, transparent), 0 4px 12px rgba(0, 0, 0, 0.65);
}
.pu-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.pu-name {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--pu-color, #ffd54f);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
  white-space: nowrap;
}
.pu-time {
  font: 700 10.5px ui-monospace, "SF Mono", Menlo, monospace;
  color: #f3ece0;
}
.pu-track {
  height: 4px;
  width: 100%;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.pu-fill {
  height: 100%;
  width: 100%;
  border-radius: 99px;
  background: var(--pu-color, #ffd54f);
  box-shadow: 0 0 8px var(--pu-color, #ffd54f);
  transition: width 0.12s linear;
}

/* --- Center-lower interact prompt --- */
.prompt-wrap {
  position: absolute;
  left: 50%;
  bottom: 24%;
  transform: translateX(-50%);
  text-align: center;
}
.prompt {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 15px;
  border-radius: 6px;
  background: rgba(12, 11, 10, 0.84);
  border: 1px solid rgba(235, 210, 165, 0.42);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.65);
  color: #f8f2e6;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.95);
  white-space: nowrap;
}
.prompt:empty { display: none; }
.prompt .key {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  padding: 0 5px;
  border-radius: 4px;
  background: rgba(244, 197, 66, 0.18);
  border: 1px solid #f4c542;
  color: #ffd966;
  font: 800 12px ui-monospace, Menlo, monospace;
}
.prompt .cost {
  color: #ffd54f;
  font-weight: 800;
  font-family: ui-monospace, Menlo, monospace;
}

/* --- Bottom-right cluster (perks, points, weapon/ammo) --- */
.br-cluster {
  position: absolute;
  right: 24px;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.perks-row {
  display: flex;
  align-items: center;
  gap: 7px;
}
.perk {
  position: relative;
  width: 34px;
  height: 34px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--perk-color) 42%, #1b1714), rgba(14, 12, 11, 0.95));
  border: 1.5px solid var(--perk-color);
  box-shadow: 0 0 10px color-mix(in srgb, var(--perk-color) 48%, transparent), 0 3px 8px rgba(0, 0, 0, 0.75);
  transform: rotate(-2deg);
}
.perk:nth-child(even) { transform: rotate(2deg); }
.perk svg { width: 18px; height: 18px; fill: #fff; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.8)); }
.perk-tag {
  position: absolute;
  bottom: -6px;
  font-size: 7.5px;
  font-weight: 900;
  letter-spacing: 0.06em;
  padding: 0 3px;
  border-radius: 2px;
  background: #12100e;
  color: var(--perk-color);
  border: 1px solid color-mix(in srgb, var(--perk-color) 65%, transparent);
}

.points-anchor {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.points-card {
  position: relative;
  min-width: 118px;
  padding: 4px 12px 4px 18px;
  border-radius: 3px 6px 6px 3px;
  background: linear-gradient(90deg, rgba(110, 18, 15, 0.08) 0%, rgba(122, 22, 18, 0.62) 22%, rgba(28, 10, 8, 0.88) 100%);
  border-right: 3px solid #f4c542;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.65);
  text-align: right;
}
.points-val {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 26px;
  font-weight: 900;
  line-height: 1.05;
  color: #f7f1e3;
  letter-spacing: 0.02em;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.9), 0 0 10px rgba(244, 197, 66, 0.25);
}

/* Floating +10 / +60 / +100 popups */
.popups {
  position: absolute;
  right: 100%;
  bottom: 0;
  margin-right: 10px;
  width: 120px;
  height: 90px;
  overflow: visible;
}
.popup {
  position: absolute;
  right: 0;
  bottom: 4px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 16px;
  font-weight: 900;
  white-space: nowrap;
  color: #ffd54f;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.95), 0 0 8px rgba(255, 196, 46, 0.45);
  animation: bo1PopupFloat 1.15s ease-out forwards;
}
.popup.spend {
  color: #ff6b5a;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.95), 0 0 8px rgba(255, 90, 74, 0.45);
}
@keyframes bo1PopupFloat {
  0% { opacity: 0; transform: translate(0, 4px) scale(0.92); }
  14% { opacity: 1; transform: translate(-8px, -6px) scale(1.06); }
  100% { opacity: 0; transform: translate(-28px, -46px) scale(0.9); }
}

.weapon-card {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 1px;
  padding: 6px 12px 7px;
  border-radius: 6px;
  background: linear-gradient(180deg, rgba(16, 14, 13, 0.72), rgba(10, 9, 8, 0.88));
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6);
  min-width: 170px;
}
.weapon-card.pap {
  border-color: rgba(114, 240, 255, 0.55);
  box-shadow: 0 0 18px rgba(96, 200, 255, 0.25), 0 4px 16px rgba(0, 0, 0, 0.65);
}
.weapon-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.weapon-name {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #e9e0cf;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.95);
}
.weapon-card.pap .weapon-name {
  color: #9df4ff;
  text-shadow: 0 0 10px rgba(100, 232, 255, 0.6), 0 1px 3px rgba(0, 0, 0, 0.95);
}
.pap-badge {
  display: none;
  font: 800 9.5px ui-monospace, Menlo, monospace;
  letter-spacing: 0.06em;
  padding: 1px 5px;
  border-radius: 3px;
  background: linear-gradient(90deg, rgba(96, 247, 255, 0.25), rgba(201, 123, 255, 0.28));
  border: 1px solid rgba(132, 236, 255, 0.65);
  color: #d8f8ff;
}
.weapon-card.pap .pap-badge { display: inline-block; }

.ammo-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-family: ui-monospace, "SF Mono", Menlo, monospace;
}
.ammo-mag {
  font-size: 30px;
  font-weight: 900;
  line-height: 1;
  color: #faf4e8;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95);
}
.ammo-mag.low {
  color: #ff6250;
  text-shadow: 0 0 12px rgba(255, 72, 54, 0.7), 0 2px 6px rgba(0, 0, 0, 0.95);
}
.ammo-sep {
  font-size: 16px;
  color: rgba(240, 230, 210, 0.45);
}
.ammo-stock {
  font-size: 17px;
  font-weight: 700;
  color: #cfc5b4;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.95);
}
`;

const PERK_META = {
  juggernog: {
    label: "JUG",
    title: "Juggernog",
    color: "#e63946",
    icon: `<path d="M12 2L4 5v6c0 5.2 3.4 9.9 8 11 4.6-1.1 8-5.8 8-11V5l-8-3zm1 10h3v2h-3v3h-2v-3H8v-2h3V9h2v3z"/>`,
  },
  speed_cola: {
    label: "SPD",
    title: "Speed Cola",
    color: "#43d17a",
    icon: `<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/>`,
  },
  quick_revive: {
    label: "REV",
    title: "Quick Revive",
    color: "#4aa8ff",
    icon: `<path d="M12 4a8 8 0 107.75 6h-2.09A6 6 0 1112 6v3l4-4-4-4v3zm-1 5v3H8v2h3v3h2v-3h3v-2h-3V9h-2z"/>`,
  },
  double_tap: {
    label: "DT",
    title: "Double Tap",
    color: "#f4b942",
    icon: `<path d="M7 4h3v4l1.5 3V20h-6v-9L7 8V4zm7 0h3v4l1.5 3V20h-6v-9L14 8V4z"/>`,
  },
};

const PERK_ALIASES = {
  jug: "juggernog",
  jugg: "juggernog",
  juggernog: "juggernog",
  speed: "speed_cola",
  speedcola: "speed_cola",
  speed_cola: "speed_cola",
  revive: "quick_revive",
  quickrevive: "quick_revive",
  quick_revive: "quick_revive",
  double: "double_tap",
  doubletap: "double_tap",
  double_tap: "double_tap",
};

const POWERUP_META = {
  max_ammo: { name: "Max Ammo", color: "#5be7ff", duration: 0 },
  insta_kill: { name: "Insta-Kill", color: "#ff5a4a", duration: 30 },
  double_points: { name: "Double Points", color: "#ffd54f", duration: 30 },
  nuke: { name: "Nuke", color: "#a6ff57", duration: 0 },
  carpenter: { name: "Carpenter", color: "#f0a454", duration: 0 },
};

function renderTallySvg(count) {
  const n = Math.max(1, Math.min(5, Math.floor(count)));
  const strokes = [];
  const xs = [10, 26, 42, 58];
  const rots = [-3.5, 2.2, -1.8, 3.0];
  const barCount = Math.min(n, 4);
  for (let i = 0; i < barCount; i += 1) {
    const x = xs[i];
    const r = rots[i];
    strokes.push(
      `<line x1="${x}" y1="8" x2="${x + r * 0.8}" y2="66" stroke="#c91e1a" stroke-width="8" stroke-linecap="round" />` +
        `<line x1="${x - 1}" y1="10" x2="${x + r * 0.8 - 0.5}" y2="64" stroke="#ff5442" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round" />`
    );
  }
  if (n === 5) {
    strokes.push(
      `<line x1="2" y1="54" x2="68" y2="20" stroke="#b51916" stroke-width="8.5" stroke-linecap="round" />` +
        `<line x1="4" y1="52" x2="66" y2="22" stroke="#ff6b57" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round" />`
    );
  }
  const w = n === 5 ? 74 : barCount * 16 + 12;
  return `<svg width="${w}" height="74" viewBox="0 0 ${w} 74" aria-label="Round ${n}">${strokes.join("")}</svg>`;
}

function normalizePerks(perks) {
  const out = [];
  const seen = new Set();
  const push = (rawId) => {
    const key = PERK_ALIASES[String(rawId).toLowerCase()];
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push(key);
  };
  if (!perks) return out;
  if (Array.isArray(perks) || perks instanceof Set) {
    for (const id of perks) push(id);
  } else if (typeof perks === "object") {
    for (const [id, active] of Object.entries(perks)) {
      if (active) push(id);
    }
  }
  return out;
}

function normalizePowerups(powerups) {
  const list = [];
  if (!powerups) return list;
  const pushEntry = (id, raw) => {
    const key = String(id).toLowerCase();
    const meta = POWERUP_META[key] ?? { name: id, color: "#ffd54f", duration: 30 };
    if (typeof raw === "number") {
      if (raw <= 0) return;
      const duration = Math.max(meta.duration || 30, raw);
      list.push({ id: key, name: meta.name, color: meta.color, remaining: raw, duration });
    } else if (raw && typeof raw === "object") {
      const remaining = Number(raw.remaining ?? raw.time ?? raw.left ?? raw.secs ?? 0);
      if (remaining <= 0) return;
      const duration = Math.max(Number(raw.duration ?? raw.max ?? meta.duration ?? 30), remaining, 1);
      list.push({
        id: key,
        name: raw.name ?? meta.name,
        color: raw.color ?? meta.color,
        remaining,
        duration,
      });
    }
  };
  if (Array.isArray(powerups)) {
    for (const entry of powerups) {
      if (!entry) continue;
      pushEntry(entry.id ?? entry.type ?? entry.name ?? "powerup", entry);
    }
  } else if (typeof powerups === "object") {
    for (const [id, val] of Object.entries(powerups)) {
      pushEntry(id, val);
    }
  }
  return list;
}

function romanTier(level) {
  const map = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V" };
  return map[level] ?? String(level);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderPromptHtml(prompt) {
  if (!prompt) return "";
  if (typeof prompt === "string") {
    const trimmed = prompt.trim();
    if (!trimmed) return "";
    return escapeHtml(trimmed);
  }
  if (typeof prompt === "object") {
    if (typeof prompt.text === "string" && prompt.text.trim()) {
      return escapeHtml(prompt.text.trim());
    }
    const label = prompt.label ?? prompt.action ?? prompt.name ?? "";
    if (!label) return "";
    const key = prompt.key ?? "E";
    const cost = Number(prompt.cost ?? 0);
    const costHtml =
      Number.isFinite(cost) && cost > 0
        ? ` <span class="cost">(\$${cost.toLocaleString()})</span>`
        : "";
    return `<span>Press</span> <span class="key">${escapeHtml(key)}</span> <span>— ${escapeHtml(label)}</span>${costHtml}`;
  }
  return "";
}

/**
 * Mount a Shadow DOM-isolated Classic BO1 Zombies HUD overlay.
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.mount=document.body] Parent element to attach the HUD host node to.
 */
export function createBo1Hud({
  mount = typeof document !== "undefined" ? document.body : null,
} = {}) {
  if (typeof document === "undefined" || !mount) {
    return {
      element: null,
      update() {},
      pushPoints() {},
      showBanner() {},
      setVisible() {},
      destroy() {},
    };
  }

  const host = document.createElement("div");
  host.className = "bo1-hud-host";
  const root = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = BO1_HUD_STYLE;
  root.appendChild(style);

  const hud = document.createElement("div");
  hud.className = "hud";
  hud.innerHTML = `
    <div class="banner-wrap"><div class="banner" data-banner></div></div>
    <div class="round-box" data-round-box>
      <div class="round-tallies" data-round-display></div>
      <div class="round-label">Round</div>
    </div>
    <div class="powerups" data-powerups></div>
    <div class="prompt-wrap"><div class="prompt" data-prompt></div></div>
    <div class="br-cluster">
      <div class="perks-row" data-perks></div>
      <div class="points-anchor">
        <div class="popups" data-popups></div>
        <div class="points-card">
          <div class="points-val" data-points>500</div>
        </div>
      </div>
      <div class="weapon-card" data-weapon-card>
        <div class="weapon-name-row">
          <span class="pap-badge" data-pap-badge>PaP</span>
          <span class="weapon-name" data-gun-name>M1911</span>
        </div>
        <div class="ammo-row">
          <span class="ammo-mag" data-mag>8</span>
          <span class="ammo-sep">/</span>
          <span class="ammo-stock" data-stock>32</span>
        </div>
      </div>
    </div>
  `;
  root.appendChild(hud);
  mount.appendChild(host);

  const bannerEl = hud.querySelector("[data-banner]");
  const roundBoxEl = hud.querySelector("[data-round-box]");
  const roundDisplayEl = hud.querySelector("[data-round-display]");
  const powerupsEl = hud.querySelector("[data-powerups]");
  const promptEl = hud.querySelector("[data-prompt]");
  const perksEl = hud.querySelector("[data-perks]");
  const popupsEl = hud.querySelector("[data-popups]");
  const pointsEl = hud.querySelector("[data-points]");
  const weaponCardEl = hud.querySelector("[data-weapon-card]");
  const papBadgeEl = hud.querySelector("[data-pap-badge]");
  const gunNameEl = hud.querySelector("[data-gun-name]");
  const magEl = hud.querySelector("[data-mag]");
  const stockEl = hud.querySelector("[data-stock]");

  let lastWave = null;
  let lastPerksKey = "";
  let lastPromptHtml = "";
  let lastPowerupsKey = "";
  let bannerTimer = 0;
  let popupLane = 0;
  const popupTimers = new Set();

  function renderWave(wave) {
    const w = Math.max(1, Math.floor(Number(wave) || 1));
    if (w === lastWave) return;
    const shouldPulse = lastWave !== null && w > lastWave;
    lastWave = w;
    if (w <= 5) {
      roundDisplayEl.innerHTML = renderTallySvg(w);
    } else {
      roundDisplayEl.innerHTML = `<span class="round-num">${w}</span>`;
    }
    if (shouldPulse) {
      roundBoxEl.classList.remove("pulse");
      // Force reflow so rapid round jumps replay the pulse.
      void roundBoxEl.offsetWidth;
      roundBoxEl.classList.add("pulse");
    }
  }

  function renderPerks(perks) {
    const ids = normalizePerks(perks);
    const key = ids.join(",");
    if (key === lastPerksKey) return;
    lastPerksKey = key;
    perksEl.innerHTML = ids
      .map((id) => {
        const meta = PERK_META[id];
        return `<div class="perk" style="--perk-color:${meta.color}" title="${escapeHtml(meta.title)}">
          <svg viewBox="0 0 24 24">${meta.icon}</svg>
          <span class="perk-tag">${meta.label}</span>
        </div>`;
      })
      .join("");
  }

  function renderPowerups(powerups) {
    const list = normalizePowerups(powerups);
    const sig = list.map((p) => `${p.id}:${p.remaining.toFixed(1)}:${p.duration}`).join("|");
    if (sig === lastPowerupsKey) return;
    lastPowerupsKey = sig;
    powerupsEl.innerHTML = list
      .map((p) => {
        const pct = Math.max(0, Math.min(100, (p.remaining / p.duration) * 100));
        return `<div class="pu-badge" style="--pu-color:${p.color}">
          <div class="pu-head">
            <span class="pu-name">${escapeHtml(p.name)}</span>
            <span class="pu-time">${Math.ceil(p.remaining)}s</span>
          </div>
          <div class="pu-track"><div class="pu-fill" style="width:${pct.toFixed(1)}%"></div></div>
        </div>`;
      })
      .join("");
  }

  function update(data = {}) {
    if (!data || typeof data !== "object") return;
    if (data.wave !== undefined) renderWave(data.wave);
    if (data.points !== undefined && data.points !== null) {
      pointsEl.textContent = Math.max(0, Math.floor(Number(data.points) || 0)).toLocaleString();
    }
    const papLevel = Math.max(0, Math.floor(Number(data.papLevel) || 0));
    if (data.gunName !== undefined) {
      gunNameEl.textContent = String(data.gunName || "");
    }
    weaponCardEl.classList.toggle("pap", papLevel > 0);
    if (papLevel > 0) {
      papBadgeEl.textContent = papLevel > 1 ? `PaP ${romanTier(papLevel)}` : "PaP";
    }
    if (data.mag !== undefined && data.mag !== null) {
      const mag = Number(data.mag);
      magEl.textContent = Number.isFinite(mag) ? String(Math.max(0, Math.floor(mag))) : "∞";
      magEl.classList.toggle("low", Number.isFinite(mag) && mag <= 5);
    }
    if (data.stock !== undefined && data.stock !== null) {
      const stock = Number(data.stock);
      stockEl.textContent = Number.isFinite(stock) ? String(Math.max(0, Math.floor(stock))) : "∞";
    }
    if (data.perks !== undefined) renderPerks(data.perks);
    if (data.powerups !== undefined) renderPowerups(data.powerups);
    if (data.prompt !== undefined) {
      const html = renderPromptHtml(data.prompt);
      if (html !== lastPromptHtml) {
        lastPromptHtml = html;
        promptEl.innerHTML = html;
      }
    }
  }

  function pushPoints(amount, label = "") {
    const n = Number(amount);
    if (!Number.isFinite(n) || n === 0) return;
    const node = document.createElement("div");
    node.className = n < 0 ? "popup spend" : "popup";
    const sign = n > 0 ? "+" : "-";
    const text = `${sign}${Math.abs(Math.round(n)).toLocaleString()}${label ? ` ${label}` : ""}`;
    node.textContent = text;
    const offset = (popupLane % 3) * 14;
    popupLane += 1;
    node.style.bottom = `${4 + offset}px`;
    popupsEl.appendChild(node);
    const t = setTimeout(() => {
      popupTimers.delete(t);
      node.remove();
    }, 1200);
    popupTimers.add(t);
  }

  function showBanner(text, color = "#ffd966", durationMs = 2400) {
    if (bannerTimer) clearTimeout(bannerTimer);
    const clean = text == null ? "" : String(text).trim();
    if (!clean) {
      bannerEl.classList.remove("show");
      return;
    }
    bannerEl.textContent = clean;
    bannerEl.style.color = color || "#ffd966";
    bannerEl.classList.add("show");
    if (durationMs > 0) {
      bannerTimer = setTimeout(() => {
        bannerEl.classList.remove("show");
      }, durationMs);
    }
  }

  function setVisible(visible) {
    host.hidden = !visible;
  }

  function destroy() {
    if (bannerTimer) clearTimeout(bannerTimer);
    for (const t of popupTimers) clearTimeout(t);
    popupTimers.clear();
    host.remove();
  }

  // Initial default render (Round 1 tally).
  renderWave(1);

  return {
    element: host,
    update,
    pushPoints,
    showBanner,
    setVisible,
    destroy,
  };
}
