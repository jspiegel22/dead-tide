// Pure BO1-inspired Fun Mode state and action handlers.
// Zero DOM dependencies so it runs identically in Node tests and Cloudflare Workers.

export const PLAYER_TOGGLES = ['god', 'demigod', 'notarget', 'noclip', 'ufo'];
export const SPEEDS = [0.5, 0.75, 1, 1.5, 2, 3];
export const TIMESCALES = [0.25, 0.5, 0.75, 1, 1.5, 2];
export const JUMPS = [39, 80, 150, 300, 600];
export const GRAVITIES = [800, 600, 400, 200, 100];

export const DEFAULT_SPEED = 1;
export const DEFAULT_TIMESCALE = 1;
export const DEFAULT_JUMP = 39;
export const DEFAULT_GRAVITY = 800;
export const MAX_POINTS = 9999990;
export const STOCK_REFILL = 999;

export const FUN_MODES = ['clip', 'stock', 'refill'];
export const ZOMBIE_MODES = ['onehit', 'passive', 'clear'];
export const WORLD_KEYS = ['timescale', 'jump', 'gravity'];

export function defaultPlayerFun() {
  return {
    god: false,
    demigod: false,
    notarget: false,
    noclip: false,
    ufo: false,
    speed: DEFAULT_SPEED,
  };
}

export function createFunState() {
  return {
    active: false,
    players: {},
    infiniteClip: false,
    infiniteStock: false,
    oneHit: false,
    passive: false,
    timescale: DEFAULT_TIMESCALE,
    jump: DEFAULT_JUMP,
    gravity: DEFAULT_GRAVITY,
    notice: null,
  };
}

export function getPlayerFun(state, id) {
  if (!state.players[id]) state.players[id] = defaultPlayerFun();
  return state.players[id];
}

export function isFunActive(state) {
  if (!state) return false;
  if (
    state.infiniteClip ||
    state.infiniteStock ||
    state.oneHit ||
    state.passive ||
    state.timescale !== DEFAULT_TIMESCALE ||
    state.jump !== DEFAULT_JUMP ||
    state.gravity !== DEFAULT_GRAVITY
  ) {
    return true;
  }
  for (const p of Object.values(state.players)) {
    if (!p) continue;
    if (p.god || p.demigod || p.notarget || p.noclip || p.ufo || p.speed !== DEFAULT_SPEED) {
      return true;
    }
  }
  return false;
}

export function stepValue(list, value, direction) {
  const dir = direction === 'up' || direction === 1 ? 1 : direction === 'down' || direction === -1 ? -1 : 0;
  let at = list.indexOf(value);
  if (at < 0) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < list.length; i++) {
      const d = Math.abs(list[i] - value);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    at = best;
  }
  return list[Math.max(0, Math.min(list.length - 1, at + dir))];
}

export function clampStep(list, value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  let best = list[0];
  let bestDist = Infinity;
  for (const entry of list) {
    const d = Math.abs(entry - num);
    if (d < bestDist) {
      bestDist = d;
      best = entry;
    }
  }
  return best;
}

export function getWorldMultipliers(state) {
  if (!state) return { timescale: 1, jumpScale: 1, gravityScale: 1 };
  return {
    timescale: state.timescale || DEFAULT_TIMESCALE,
    jumpScale: (state.jump || DEFAULT_JUMP) / DEFAULT_JUMP,
    gravityScale: (state.gravity || DEFAULT_GRAVITY) / DEFAULT_GRAVITY,
  };
}

export function resetFunState(state) {
  state.players = {};
  state.infiniteClip = false;
  state.infiniteStock = false;
  state.oneHit = false;
  state.passive = false;
  state.timescale = DEFAULT_TIMESCALE;
  state.jump = DEFAULT_JUMP;
  state.gravity = DEFAULT_GRAVITY;
  state.notice = null;
  state.active = false;
  return state;
}

export function validateFunAction(action) {
  if (!action || typeof action !== 'object') return null;
  const kind = action.kind || action.action;
  if (typeof kind !== 'string') return null;

  if (kind === 'toggle') {
    if (!PLAYER_TOGGLES.includes(action.key)) return null;
    return {
      kind: 'toggle',
      key: action.key,
      target: action.target ?? 'all',
      value: typeof action.value === 'boolean' ? action.value : undefined,
    };
  }
  if (kind === 'speed') {
    const value = action.value !== undefined ? clampStep(SPEEDS, action.value) : undefined;
    if (action.value !== undefined && value === null) return null;
    return {
      kind: 'speed',
      target: action.target ?? 'all',
      dir: action.dir,
      value,
    };
  }
  if (kind === 'points') {
    const amt = action.amount;
    if (amt !== 'max' && amt !== 'zero' && (!Number.isFinite(Number(amt)) || Number(amt) < 0)) return null;
    return {
      kind: 'points',
      target: action.target ?? 'all',
      amount: amt === 'max' || amt === 'zero' ? amt : Math.round(Number(amt)),
    };
  }
  if (kind === 'ammo') {
    if (!FUN_MODES.includes(action.mode)) return null;
    return {
      kind: 'ammo',
      mode: action.mode,
      target: action.target ?? 'all',
      value: typeof action.value === 'boolean' ? action.value : undefined,
    };
  }
  if (kind === 'zombies') {
    if (!ZOMBIE_MODES.includes(action.mode)) return null;
    return {
      kind: 'zombies',
      mode: action.mode,
      value: typeof action.value === 'boolean' ? action.value : undefined,
    };
  }
  if (kind === 'world') {
    if (!WORLD_KEYS.includes(action.key)) return null;
    const list = action.key === 'timescale' ? TIMESCALES : action.key === 'jump' ? JUMPS : GRAVITIES;
    const value = action.value !== undefined ? clampStep(list, action.value) : undefined;
    if (action.value !== undefined && value === null) return null;
    return {
      kind: 'world',
      key: action.key,
      dir: action.dir,
      value,
    };
  }
  if (kind === 'weapon') {
    if (typeof action.weapon !== 'string' || !action.weapon) return null;
    return {
      kind: 'weapon',
      weapon: action.weapon,
      target: action.target,
    };
  }
  if (kind === 'reset') {
    return { kind: 'reset' };
  }
  return null;
}

function resolveTargets(players, target) {
  if (!Array.isArray(players)) return [];
  if (target === 'all' || target === undefined || target === null) return players;
  return players.filter(p => p && (p.id === target || p.slot === target));
}

function refillPlayerAmmo(p, gunsMap) {
  if (!p || !Array.isArray(p.loadout)) return;
  for (const clip of p.loadout) {
    if (!clip) continue;
    const spec = gunsMap && gunsMap[clip.id];
    if (spec) {
      clip.mag = Math.max(clip.mag, spec.mag || clip.mag);
      clip.stock = Math.max(clip.stock, spec.stock || STOCK_REFILL);
    } else {
      clip.stock = Math.max(clip.stock || 0, STOCK_REFILL);
    }
  }
  if (p.gun !== 'rocket') p.reload = 0;
}

export function applyFunAction(state, rawAction, players = [], enemies = [], gunsMap = null) {
  const action = validateFunAction(rawAction);
  if (!action) return { ok: false, reason: 'invalid_action' };

  const result = { ok: true, kind: action.kind };

  switch (action.kind) {
    case 'toggle': {
      const targets = resolveTargets(players, action.target);
      const ids = targets.length ? targets.map(p => p.id) : (action.target !== 'all' ? [action.target] : []);
      const turnOn =
        action.value !== undefined
          ? action.value
          : !ids.every(id => getPlayerFun(state, id)[action.key]);
      for (const id of ids) {
        getPlayerFun(state, id)[action.key] = turnOn;
      }
      result.value = turnOn;
      result.notice = `${action.key} ${turnOn ? 'ON' : 'OFF'}`;
      break;
    }
    case 'speed': {
      const targets = resolveTargets(players, action.target);
      const ids = targets.length ? targets.map(p => p.id) : (action.target !== 'all' ? [action.target] : []);
      let next = DEFAULT_SPEED;
      for (const id of ids) {
        const pf = getPlayerFun(state, id);
        next = action.value !== undefined ? action.value : stepValue(SPEEDS, pf.speed, action.dir);
        pf.speed = next;
      }
      result.value = next;
      result.notice = `Speed ${next}×`;
      break;
    }
    case 'points': {
      const targets = resolveTargets(players, action.target);
      for (const p of targets) {
        const cur = Number.isFinite(p.points) ? p.points : 0;
        if (action.amount === 'max') p.points = MAX_POINTS;
        else if (action.amount === 'zero') p.points = 0;
        else p.points = Math.min(MAX_POINTS, cur + action.amount);
      }
      result.notice =
        action.amount === 'max'
          ? 'Points set to Max'
          : action.amount === 'zero'
            ? 'Points reset to 0'
            : `Points +${action.amount.toLocaleString()}`;
      break;
    }
    case 'ammo': {
      if (action.mode === 'clip') {
        state.infiniteClip = action.value !== undefined ? action.value : !state.infiniteClip;
        result.value = state.infiniteClip;
        result.notice = `Infinite clip ${state.infiniteClip ? 'ON' : 'OFF'}`;
      } else if (action.mode === 'stock') {
        state.infiniteStock = action.value !== undefined ? action.value : !state.infiniteStock;
        result.value = state.infiniteStock;
        result.notice = `Infinite reserve ${state.infiniteStock ? 'ON' : 'OFF'}`;
      } else if (action.mode === 'refill') {
        const targets = resolveTargets(players, action.target);
        for (const p of targets) refillPlayerAmmo(p, gunsMap);
        result.notice = 'Ammo refilled';
      }
      break;
    }
    case 'zombies': {
      if (action.mode === 'onehit') {
        state.oneHit = action.value !== undefined ? action.value : !state.oneHit;
        result.value = state.oneHit;
        result.notice = `One-hit zombies ${state.oneHit ? 'ON' : 'OFF'}`;
      } else if (action.mode === 'passive') {
        state.passive = action.value !== undefined ? action.value : !state.passive;
        result.value = state.passive;
        result.notice = `Passive zombies ${state.passive ? 'ON' : 'OFF'}`;
      } else if (action.mode === 'clear') {
        let cleared = 0;
        if (Array.isArray(enemies)) {
          for (const e of enemies) {
            if (e && e.hp > 0) {
              e.hp = 0;
              cleared++;
            }
          }
        }
        result.cleared = cleared;
        result.notice = `Cleared ${cleared} zombies`;
      }
      break;
    }
    case 'world': {
      const list = action.key === 'timescale' ? TIMESCALES : action.key === 'jump' ? JUMPS : GRAVITIES;
      const next =
        action.value !== undefined ? action.value : stepValue(list, state[action.key], action.dir);
      state[action.key] = next;
      result.value = next;
      result.notice = `${action.key} ${next}${action.key === 'timescale' ? '×' : ''}`;
      break;
    }
    case 'weapon': {
      if (gunsMap && !Object.hasOwn(gunsMap, action.weapon)) {
        result.ok = false;
        result.reason = 'missing_weapon';
        result.notice = `${action.weapon} is not available`;
        break;
      }
      result.given = action.weapon;
      result.notice = `${gunsMap?.[action.weapon]?.name || action.weapon} given`;
      break;
    }
    case 'reset': {
      resetFunState(state);
      result.notice = 'Fun mode reset';
      break;
    }
  }

  state.notice = result.notice || null;
  state.active = isFunActive(state);
  return result;
}
