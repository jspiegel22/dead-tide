// Collapsible BO1 "Fun Mode & Arsenal" overlay card for Dead Tide.
// Styled after AllanLotta/bo1-zombies-coop/src/ui/styles.js and isolated in a Shadow DOM
// so zero styles leak into or out of Dead Tide's HUD.
// Purely callback-driven: wire it up with `createBo1Panel({ onAction, getState })`.

export const BO1_PANEL_WEAPONS = [
  ["raygun", "Ray Gun"],
  ["thundergun", "Thundergun"],
  ["wunderwaffe", "Wunderwaffe"],
  ["freezegun", "Winter's Howl"],
  ["galil", "Galil"],
  ["commando", "Commando"],
  ["rpk", "RPK"],
  ["spas", "SPAS-12"],
];

const SPEEDS = [0.5, 0.75, 1, 1.5, 2, 3];
const TIMESCALES = [0.25, 0.5, 0.75, 1, 1.5, 2];
const JUMPS = [39, 80, 150, 300, 600];
const GRAVITIES = [800, 600, 400, 200, 100];

export const BO1_PANEL_STYLE = `
:host {
  all: initial;
  position: fixed;
  top: 12px;
  right: 12px;
  z-index: 2147483000;
  font: 13px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--fg);
  --bg: rgba(18, 17, 16, 0.94);
  --bg2: #1b1917;
  --bg3: #24211e;
  --line: #34302b;
  --fg: #ece6dc;
  --muted: #9d958a;
  --dim: #736b61;
  --accent: #e2552f;
  --accent2: #f07a4f;
  --ok: #63d471;
  --wait: #f4c542;
  --bad: #ff6b5a;
}
* { box-sizing: border-box; }
.launcher {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border-radius: 99px;
  background: var(--bg);
  border: 1px solid var(--line);
  color: var(--fg);
  font-size: 11.5px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(6px);
  transition: border-color 0.12s, background 0.12s;
}
.launcher:hover { border-color: var(--accent); background: #1f1b18; }
.launcher .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
.launcher kbd {
  font: 600 10px ui-monospace, "SF Mono", Menlo, monospace;
  color: var(--muted);
  background: var(--bg3);
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 1px 4px;
}
:host(.open) .launcher { display: none; }
.card {
  display: none;
  width: 312px;
  max-height: calc(100vh - 24px);
  overflow: auto;
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 10px;
  box-shadow: 0 14px 42px rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
}
:host(.open) .card { display: block; }
.head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: linear-gradient(180deg, #1e1b18, #141210);
  border-bottom: 1px solid var(--line);
  position: sticky;
  top: 0;
  z-index: 2;
}
.mark { display: grid; grid-template-columns: 6px 6px; gap: 2px; flex: none; }
.mark i { width: 6px; height: 6px; border-radius: 1.5px; background: var(--accent); }
.mark i:nth-child(2) { background: #5aa8ff; }
.mark i:nth-child(3) { background: var(--wait); }
.mark i:nth-child(4) { background: var(--ok); }
.title { flex: 1; min-width: 0; }
.title b { display: block; font-size: 12.5px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
.title span { display: block; font-size: 11px; color: var(--muted); }
button.icon {
  all: unset;
  cursor: pointer;
  color: var(--muted);
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 5px;
  font-size: 16px;
}
button.icon:hover { background: var(--bg3); color: var(--fg); }
.body { padding: 11px 12px; display: grid; gap: 11px; }
.notice {
  border-radius: 7px;
  padding: 7px 9px;
  font-size: 11.5px;
  background: var(--bg2);
  border: 1px solid var(--line);
  border-left: 3px solid var(--ok);
  color: var(--fg);
}
.notice:empty { display: none; }
.section { display: grid; gap: 6px; padding-top: 8px; border-top: 1px solid var(--line); }
.section:first-child { padding-top: 0; border-top: 0; }
.label {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--dim);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.label em { font-style: normal; letter-spacing: 0; text-transform: none; color: var(--ok); font-family: ui-monospace, Menlo, monospace; font-size: 11px; }
.chips { display: flex; flex-wrap: wrap; gap: 5px; }
button.tchip {
  all: unset;
  cursor: pointer;
  font-size: 11.5px;
  font-weight: 650;
  padding: 4px 10px;
  border-radius: 99px;
  border: 1px solid var(--line);
  background: var(--bg3);
  color: var(--muted);
  transition: border-color 0.12s, background 0.12s, color 0.12s;
}
button.tchip:hover { color: var(--fg); border-color: #4a443d; }
button.tchip.on { background: rgba(226, 85, 47, 0.22); border-color: var(--accent); color: #fff; }
button.tchip.plain { border-style: dashed; }
.stepper { display: flex; align-items: center; gap: 6px; font-size: 12px; }
.stepper .flabel { flex: 1; color: var(--muted); }
.sval { min-width: 48px; text-align: center; font: 650 12px ui-monospace, Menlo, monospace; color: var(--fg); }
button.sbtn {
  all: unset;
  cursor: pointer;
  width: 24px;
  height: 22px;
  display: grid;
  place-items: center;
  border-radius: 6px;
  background: var(--bg3);
  border: 1px solid var(--line);
  color: var(--fg);
  font-weight: 700;
}
button.sbtn:hover { border-color: var(--accent); }
.row { display: flex; gap: 5px; }
.row > * { flex: 1; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
button.act {
  all: unset;
  box-sizing: border-box;
  text-align: center;
  cursor: pointer;
  padding: 6px 8px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--bg3);
  color: var(--fg);
  font-weight: 650;
  font-size: 11.5px;
  transition: background 0.12s, border-color 0.12s;
}
button.act:hover { background: #2e2a26; border-color: #4a443d; }
button.act.wonder { border-color: rgba(99, 212, 113, 0.32); }
button.act.wonder:hover { border-color: var(--ok); background: rgba(99, 212, 113, 0.12); }
button.act.ghost { background: transparent; color: var(--muted); }
button.act.ghost:hover { color: var(--fg); border-color: var(--bad); }
.slider-row { display: grid; gap: 3px; }
.slider-head { display: flex; justify-content: space-between; font-size: 11.5px; color: var(--muted); }
.slider-head span:last-child { font: 650 11.5px ui-monospace, Menlo, monospace; color: var(--fg); }
input[type="range"] { width: 100%; accent-color: var(--accent); cursor: pointer; margin: 0; height: 14px; }
button.act.classic {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-color: rgba(201, 30, 26, 0.45);
  background: rgba(145, 22, 18, 0.14);
}
button.act.classic:hover { border-color: #d92a22; background: rgba(185, 28, 22, 0.24); }
button.act.classic.on {
  border-color: #e23f34;
  background: rgba(201, 30, 26, 0.34);
  color: #fff;
  box-shadow: 0 0 12px rgba(226, 63, 52, 0.28);
}
button.act.classic .state-pill {
  font: 800 9.5px ui-monospace, Menlo, monospace;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 1px 6px;
  border-radius: 99px;
  border: 1px solid var(--line);
  background: var(--bg2);
  color: var(--muted);
}
button.act.classic.on .state-pill {
  border-color: #ff6b5a;
  background: rgba(255, 107, 90, 0.2);
  color: #ffd5cf;
}
.bo1-badge {
  font: 700 10px ui-monospace, Menlo, monospace;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 1px 6px;
  border-radius: 99px;
  background: rgba(99, 212, 113, 0.12);
  border: 1px solid rgba(99, 212, 113, 0.38);
  color: var(--ok);
}
`;

const fmtMult = (v) => (Number.isInteger(v) ? `${v}×` : `${Number(v).toFixed(2).replace(/0$/, "")}×`);

function nearestIndex(list, value) {
  let best = 0;
  let dist = Infinity;
  for (let i = 0; i < list.length; i += 1) {
    const d = Math.abs(list[i] - value);
    if (d < dist) {
      dist = d;
      best = i;
    }
  }
  return best;
}

const DEFAULT_STATE = {
  classicMode: false,
  god: false,
  demigod: false,
  notarget: false,
  speed: 1,
  points: null,
  infiniteClip: false,
  infiniteStock: false,
  oneHit: false,
  passive: false,
  timescale: 1,
  jump: 39,
  gravity: 800,
};

const WONDER_SET = new Set(["raygun", "thundergun", "wunderwaffe", "freezegun"]);

/**
 * Mount a collapsible BO1 Fun Mode & Arsenal overlay card.
 *
 * @param {object} options
 * @param {(action: object) => void} options.onAction Callback invoked for every button/slider interaction.
 * @param {() => object} [options.getState] Returns current Fun Mode state snapshot for visual sync.
 * @param {string} [options.toggleKey='F9'] Keyboard `event.code` or `event.key` to toggle the card.
 * @param {HTMLElement} [options.mount=document.body] Parent element to attach the host node to.
 * @param {boolean} [options.initiallyOpen=false] Whether to start expanded.
 */
export function createBo1Panel({
  onAction = () => {},
  getState = () => ({}),
  toggleKey = "F9",
  mount = typeof document !== "undefined" ? document.body : null,
  initiallyOpen = false,
} = {}) {
  if (typeof document === "undefined" || !mount) {
    return {
      element: null,
      open() {},
      close() {},
      toggle() {},
      isOpen: () => false,
      render() {},
      setNotice() {},
      destroy() {},
    };
  }

  const host = document.createElement("div");
  host.className = "bo1-fun-host";
  if (initiallyOpen) host.classList.add("open");
  const root = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = BO1_PANEL_STYLE;
  root.appendChild(style);

  const launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "launcher";
  launcher.innerHTML = `<span class="dot"></span><span>BO1 Fun</span><kbd>${toggleKey}</kbd>`;
  root.appendChild(launcher);

  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <div class="head">
      <div class="mark"><i></i><i></i><i></i><i></i></div>
      <div class="title">
        <b>Fun Mode &amp; Arsenal</b>
        <span>BO1 Zombies controls · ${toggleKey} to hide</span>
      </div>
      <button type="button" class="icon" data-close title="Collapse">×</button>
    </div>
    <div class="body">
      <div class="notice" data-notice></div>

      <div class="section">
        <div class="label"><span>Classic Mode</span></div>
        <button type="button" class="act classic" data-toggle="classicMode">
          <span>Classic Zombies HUD &amp; Rules</span>
          <span class="state-pill" data-classic-pill>Off</span>
        </button>
      </div>

      <div class="section">
        <div class="label"><span>Players</span><em data-points></em></div>
        <div class="chips">
          <button type="button" class="tchip" data-toggle="god">God</button>
          <button type="button" class="tchip" data-toggle="demigod">Can't die</button>
          <button type="button" class="tchip" data-toggle="notarget">Invisible</button>
        </div>
        <div class="stepper">
          <span class="flabel">Speed</span>
          <button type="button" class="sbtn" data-speed="-1">−</button>
          <span class="sval" data-val="speed">1×</span>
          <button type="button" class="sbtn" data-speed="1">+</button>
        </div>
        <div class="row">
          <button type="button" class="act" data-points-add="5000">+5k</button>
          <button type="button" class="act" data-points-add="50000">+50k</button>
          <button type="button" class="act" data-points-add="max">Max</button>
        </div>
      </div>

      <div class="section">
        <div class="label"><span>Ammo</span></div>
        <div class="chips">
          <button type="button" class="tchip" data-ammo="infiniteClip">Infinite clip</button>
          <button type="button" class="tchip" data-ammo="infiniteStock">Infinite reserve</button>
          <button type="button" class="tchip plain" data-ammo="refill">Refill</button>
        </div>
      </div>

      <div class="section">
        <div class="label"><span>Zombies</span></div>
        <div class="chips">
          <button type="button" class="tchip" data-zombies="oneHit">One-hit kill</button>
          <button type="button" class="tchip" data-zombies="passive">Passive</button>
          <button type="button" class="tchip plain" data-zombies="clear">Clear wave</button>
        </div>
      </div>

      <div class="section">
        <div class="label"><span>World</span></div>
        <div class="slider-row">
          <div class="slider-head"><span>Timescale</span><span data-val="timescale">1×</span></div>
          <input type="range" min="0" max="${TIMESCALES.length - 1}" step="1" value="3" data-world-range="timescale">
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Jump height</span><span data-val="jump">39</span></div>
          <input type="range" min="0" max="${JUMPS.length - 1}" step="1" value="0" data-world-range="jump">
        </div>
        <div class="slider-row">
          <div class="slider-head"><span>Gravity</span><span data-val="gravity">800</span></div>
          <input type="range" min="0" max="${GRAVITIES.length - 1}" step="1" value="0" data-world-range="gravity">
        </div>
      </div>

      <div class="section">
        <div class="label"><span>BO1 Weapons</span><span class="bo1-badge" title="Quick-equip classic BO1 arsenal">BO1 Only Weapons</span></div>
        <div class="grid">
          ${BO1_PANEL_WEAPONS.map(
            ([id, label]) =>
              `<button type="button" class="act${WONDER_SET.has(id) ? " wonder" : ""}" data-give="${id}">${label}</button>`
          ).join("")}
        </div>
      </div>

      <div class="section">
        <button type="button" class="act ghost" data-reset>Reset everything</button>
      </div>
    </div>
  `;
  root.appendChild(card);

  const WORLD_LISTS = {
    timescale: TIMESCALES,
    jump: JUMPS,
    gravity: GRAVITIES,
  };

  let noticeTimer = 0;
  const noticeEl = card.querySelector("[data-notice]");

  function setNotice(text, ms = 3200) {
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeEl.textContent = text || "";
    if (text && ms > 0) {
      noticeTimer = setTimeout(() => {
        noticeEl.textContent = "";
      }, ms);
    }
  }

  function readState() {
    const raw = getState?.() ?? {};
    const player = raw.player ?? raw;
    return {
      ...DEFAULT_STATE,
      ...raw,
      classicMode: Boolean(raw.classicMode ?? raw.bo1?.enabled),
      god: Boolean(player.god ?? raw.god),
      demigod: Boolean(player.demigod ?? raw.demigod),
      notarget: Boolean(player.notarget ?? raw.notarget),
      speed: Number(player.speed ?? raw.speed ?? 1),
      points: typeof player.points === "number" ? player.points : typeof raw.points === "number" ? raw.points : null,
      infiniteClip: Boolean(raw.infiniteClip),
      infiniteStock: Boolean(raw.infiniteStock),
      oneHit: Boolean(raw.oneHit),
      passive: Boolean(raw.passive),
      timescale: Number(raw.timescale ?? 1),
      jump: Number(raw.jump ?? 39),
      gravity: Number(raw.gravity ?? 800),
    };
  }

  function render() {
    const s = readState();
    const classicBtn = card.querySelector('[data-toggle="classicMode"]');
    if (classicBtn) classicBtn.classList.toggle("on", s.classicMode);
    const classicPill = card.querySelector("[data-classic-pill]");
    if (classicPill) classicPill.textContent = s.classicMode ? "On" : "Off";
    for (const key of ["god", "demigod", "notarget"]) {
      const btn = card.querySelector(`[data-toggle="${key}"]`);
      if (btn) btn.classList.toggle("on", s[key]);
    }
    for (const key of ["infiniteClip", "infiniteStock"]) {
      const btn = card.querySelector(`[data-ammo="${key}"]`);
      if (btn) btn.classList.toggle("on", s[key]);
    }
    for (const key of ["oneHit", "passive"]) {
      const btn = card.querySelector(`[data-zombies="${key}"]`);
      if (btn) btn.classList.toggle("on", s[key]);
    }
    const pointsEl = card.querySelector("[data-points]");
    if (pointsEl) pointsEl.textContent = s.points == null ? "" : s.points.toLocaleString();

    const speedEl = card.querySelector('[data-val="speed"]');
    if (speedEl) speedEl.textContent = fmtMult(s.speed);

    const tsEl = card.querySelector('[data-val="timescale"]');
    if (tsEl) tsEl.textContent = fmtMult(s.timescale);
    const jumpEl = card.querySelector('[data-val="jump"]');
    if (jumpEl) jumpEl.textContent = String(s.jump);
    const gravEl = card.querySelector('[data-val="gravity"]');
    if (gravEl) gravEl.textContent = String(s.gravity);

    for (const [key, list] of Object.entries(WORLD_LISTS)) {
      const range = card.querySelector(`[data-world-range="${key}"]`);
      if (range) range.value = String(nearestIndex(list, s[key]));
    }
  }

  function dispatch(action) {
    onAction(action);
    render();
  }

  const isOpen = () => host.classList.contains("open");
  const open = () => {
    host.classList.add("open");
    render();
  };
  const close = () => host.classList.remove("open");
  const toggle = () => (isOpen() ? close() : open());

  launcher.addEventListener("click", open);
  card.addEventListener("click", (event) => {
    const el = event.target.closest("button");
    if (!el) return;
    if (el.hasAttribute("data-close")) return close();
    if (el.hasAttribute("data-toggle")) return dispatch({ type: "toggle", key: el.getAttribute("data-toggle") });
    if (el.hasAttribute("data-speed")) return dispatch({ type: "speed", dir: Number(el.getAttribute("data-speed")) });
    if (el.hasAttribute("data-points-add")) {
      const raw = el.getAttribute("data-points-add");
      return dispatch({ type: "points", amount: raw === "max" ? "max" : Number(raw) });
    }
    if (el.hasAttribute("data-ammo")) return dispatch({ type: "ammo", key: el.getAttribute("data-ammo") });
    if (el.hasAttribute("data-zombies")) return dispatch({ type: "zombies", key: el.getAttribute("data-zombies") });
    if (el.hasAttribute("data-give")) {
      const weapon = el.getAttribute("data-give");
      const label = BO1_PANEL_WEAPONS.find(([id]) => id === weapon)?.[1] ?? weapon;
      dispatch({ type: "give", weapon });
      setNotice(`${label} requested.`);
      return;
    }
    if (el.hasAttribute("data-reset")) {
      dispatch({ type: "reset" });
      setNotice("Fun Mode reset.");
    }
  });

  card.addEventListener("input", (event) => {
    const el = event.target;
    if (!el.matches?.("[data-world-range]")) return;
    const key = el.getAttribute("data-world-range");
    const list = WORLD_LISTS[key];
    const value = list[Number(el.value)];
    const current = readState()[key];
    const dir = value > current ? 1 : value < current ? -1 : 0;
    dispatch({ type: "world", key, value, dir });
  });

  const onKeyDown = (event) => {
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || event.target?.isContentEditable) return;
    if (event.code === toggleKey || event.key === toggleKey) {
      event.preventDefault();
      toggle();
    }
  };
  addEventListener("keydown", onKeyDown);

  mount.appendChild(host);
  render();

  return {
    element: host,
    open,
    close,
    toggle,
    isOpen,
    render,
    setNotice,
    destroy() {
      if (noticeTimer) clearTimeout(noticeTimer);
      removeEventListener("keydown", onKeyDown);
      host.remove();
    },
  };
}
