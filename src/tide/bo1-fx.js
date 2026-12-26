import * as T from 'three';

/**
 * Iconic Call of Duty: Black Ops 1 Zombies–inspired color palette for
 * Wonder Weapons and Pack-a-Punch emissive accents.
 */
export const BO1_FX_COLORS = {
  raygun: {
    core: 0xeafff5,
    plasma: 0x22ff6e,
    splash: 0x00e5ff,
    light: 0x2cff82
  },
  wunderwaffe: {
    core: 0xffffff,
    arc: 0x62dcff,
    outer: 0x249bff,
    light: 0x55d8ff
  },
  thundergun: {
    core: 0xeaf6ff,
    ring: 0xaadfff,
    mist: 0x8fb8d6,
    light: 0xbce6ff
  },
  freezegun: {
    core: 0xf0fcff,
    shard: 0x4cd4ff,
    frost: 0x99ecff,
    light: 0x5cd8ff
  },
  pap: {
    primary: 0xb85cff,
    secondary: 0x3ef2ff,
    ember: 0xffb347
  }
};

const _vA = new T.Vector3();
const _vB = new T.Vector3();
const _vDir = new T.Vector3();
const _vUp = new T.Vector3(0, 1, 0);
const _vRight = new T.Vector3();
const _vOrtho = new T.Vector3();
const _quat = new T.Quaternion();
const _colA = new T.Color();
const _colB = new T.Color();

/**
 * Safely convert an array `[x,y,z]`, plain `{x,y,z}`, or `THREE.Vector3`
 * into a target `THREE.Vector3`. Returns `null` if invalid/non-finite.
 */
export function normalizeVec3(input, out = new T.Vector3()) {
  if (!input) return null;
  let x, y, z;
  if (Array.isArray(input)) {
    [x, y, z] = input;
  } else if (typeof input === 'object') {
    x = input.x;
    y = input.y;
    z = input.z;
  } else {
    return null;
  }
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
  return out.set(x, y, z);
}

/**
 * Pure math helper generating jagged lightning vertices between `from` and `to`.
 * Deterministic when `seed` is provided so tests and layered arcs remain stable.
 */
export function buildLightningPoints(from, to, segments = 8, jitter = 0.34, seed = 0) {
  const a = normalizeVec3(from, new T.Vector3());
  const b = normalizeVec3(to, new T.Vector3());
  if (!a || !b) return [];
  const segs = Math.max(2, Math.floor(segments));
  const dir = new T.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 1e-4) return [a, b];
  dir.multiplyScalar(1 / len);

  const up = Math.abs(dir.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
  const right = new T.Vector3().crossVectors(dir, up).normalize();
  const ortho = new T.Vector3().crossVectors(right, dir).normalize();

  let s = (seed * 9301 + 49297) | 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };

  const amp = jitter * Math.min(1.6, Math.max(0.25, len * 0.16));
  const pts = [a];
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const falloff = Math.sin(Math.PI * t);
    const p = new T.Vector3().lerpVectors(a, b, t);
    p.addScaledVector(right, rand() * amp * falloff);
    p.addScaledVector(ortho, rand() * amp * falloff);
    pts.push(p);
  }
  pts.push(b);
  return pts;
}

/**
 * Subtle Pack-a-Punch emissive material shimmer helper.
 * Accepts a `THREE.Material`, an array of materials, or a `THREE.Object3D`.
 * Restores original emissive properties cleanly via `restore()`.
 */
export function createPapAura(target, opts = {}) {
  const primary = new T.Color(opts.primary ?? BO1_FX_COLORS.pap.primary);
  const secondary = new T.Color(opts.secondary ?? BO1_FX_COLORS.pap.secondary);
  const speed = opts.speed ?? 1.85;
  const baseIntensity = opts.intensity ?? 0.52;
  const entries = [];
  const seen = new Set();

  function collectMaterial(mat) {
    if (!mat || seen.has(mat)) return;
    if (!mat.emissive || typeof mat.emissiveIntensity !== 'number') return;
    seen.add(mat);
    entries.push({
      mat,
      color: mat.emissive.clone(),
      intensity: mat.emissiveIntensity
    });
  }

  if (Array.isArray(target)) {
    for (const item of target) collectMaterial(item);
  } else if (target?.isObject3D && typeof target.traverse === 'function') {
    target.traverse(node => {
      if (!node.material) return;
      if (Array.isArray(node.material)) {
        for (const m of node.material) collectMaterial(m);
      } else {
        collectMaterial(node.material);
      }
    });
  } else {
    collectMaterial(target);
  }

  let level = opts.level ?? (entries.length ? 1 : 0);

  function update(time = 0, nextLevel) {
    if (typeof nextLevel === 'number') level = nextLevel;
    const strength = Math.max(0, Math.min(3, level));
    if (!entries.length) return;
    if (strength <= 0.001) {
      restore();
      return;
    }
    const wave = 0.5 + 0.5 * Math.sin(time * speed);
    const pulse = 0.72 + 0.28 * Math.sin(time * speed * 2.1 + 0.8);
    _colA.copy(primary).lerp(secondary, wave);
    const glow = baseIntensity * Math.min(1.65, 0.75 + strength * 0.28) * pulse;
    for (const e of entries) {
      e.mat.emissive.copy(e.color).lerp(_colA, 0.72);
      e.mat.emissiveIntensity = e.intensity + glow;
    }
  }

  function setLevel(nextLevel) {
    level = nextLevel;
    if (level <= 0) restore();
  }

  function restore() {
    for (const e of entries) {
      e.mat.emissive.copy(e.color);
      e.mat.emissiveIntensity = e.intensity;
    }
  }

  return {
    update,
    setLevel,
    restore,
    dispose: restore,
    get count() { return entries.length; }
  };
}

/**
 * Lightweight, pooled Three.js VFX controller for BO1 Wonder Weapons.
 * - Zero dynamic light allocations (fixed 2-light pool avoids shader hitching).
 * - Bounded effect counts so heavy fire never leaks memory or drops FPS.
 * - Center-safe opacity to keep mouse-aiming reticle visibility crisp.
 */
export function createBo1FX(scene) {
  const root = new T.Group();
  root.name = 'BO1 Wonder FX';
  if (scene) scene.add(root);

  // Shared base geometries (disposed only in dispose())
  const boltGeo = new T.SphereGeometry(0.11, 10, 8);
  const boltHaloGeo = new T.SphereGeometry(0.24, 10, 8);
  const ringGeo = new T.RingGeometry(0.72, 1.0, 48);
  ringGeo.rotateX(-Math.PI / 2);
  const discGeo = new T.CircleGeometry(0.88, 32);
  discGeo.rotateX(-Math.PI / 2);
  const shockRingGeo = new T.RingGeometry(0.76, 1.0, 40);
  const coneGeo = new T.ConeGeometry(1.0, 1.0, 28, 1, true);
  coneGeo.rotateX(Math.PI / 2); // Tip at -Z, mouth at +Z
  coneGeo.translate(0, 0, 0.5);
  const shardGeo = new T.OctahedronGeometry(0.085, 0);
  const sparkGeo = new T.OctahedronGeometry(0.065, 0);

  // Pre-allocated point light pool (never mutates light count in scene)
  const lights = [0, 1].map(() => {
    const l = new T.PointLight(0xffffff, 0, 14, 1.8);
    l.castShadow = false;
    root.add(l);
    return { light: l, age: 0, life: 0, peak: 0 };
  });
  let lightCursor = 0;

  const active = [];
  let maxActive = 64;
  let motion = 1;
  let seedCounter = 1;

  function flashLight(pos, color, peak, life, distance = 12) {
    const slot = lights[lightCursor++ % lights.length];
    slot.light.color.setHex(color);
    slot.light.position.copy(pos);
    slot.light.distance = distance;
    slot.peak = Math.min(48, peak) * (0.25 + 0.75 * motion);
    slot.light.intensity = slot.peak;
    slot.age = 0;
    slot.life = Math.max(0.06, life);
  }

  function pushEffect(entry) {
    while (active.length >= maxActive) {
      const oldest = active.shift();
      cleanupEntry(oldest);
    }
    root.add(entry.obj);
    active.push(entry);
  }

  function cleanupEntry(entry) {
    root.remove(entry.obj);
    if (entry.dispose) entry.dispose();
  }

  /**
   * Ray Gun plasma bolt + glowing green/cyan expanding splash ring.
   */
  function raygun(from, to, opts = {}) {
    const end = normalizeVec3(to, new T.Vector3());
    if (!end) return false;
    const start = normalizeVec3(from, new T.Vector3()) ?? end.clone().add(new T.Vector3(0, 0.25, 1.5));
    const radius = Math.max(1.2, Math.min(8, opts.radius ?? 3.1));
    const group = new T.Group();
    const disposables = [];

    const coreMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.raygun.core,
      toneMapped: false,
      transparent: true,
      opacity: 0.96,
      depthWrite: false
    });
    const haloMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.raygun.plasma,
      toneMapped: false,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    const ringMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.raygun.splash,
      toneMapped: false,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending
    });
    const innerRingMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.raygun.plasma,
      toneMapped: false,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending
    });
    const discMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.raygun.plasma,
      toneMapped: false,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending
    });
    disposables.push(coreMat, haloMat, ringMat, innerRingMat, discMat);

    const bolt = new T.Group();
    const core = new T.Mesh(boltGeo, coreMat);
    const halo = new T.Mesh(boltHaloGeo, haloMat);
    const distLen = start.distanceTo(end);
    if (distLen > 0.15) {
      _vDir.subVectors(end, start).normalize();
      bolt.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), _vDir);
      core.scale.set(0.9, 0.9, 2.2);
      halo.scale.set(0.85, 0.85, 1.9);
    }
    bolt.position.copy(start);
    bolt.add(core, halo);

    const ring = new T.Mesh(ringGeo, ringMat);
    const innerRing = new T.Mesh(ringGeo, innerRingMat);
    const disc = new T.Mesh(discGeo, discMat);
    ring.position.set(end.x, end.y + 0.08, end.z);
    innerRing.position.set(end.x, end.y + 0.1, end.z);
    disc.position.set(end.x, end.y + 0.06, end.z);
    ring.renderOrder = innerRing.renderOrder = disc.renderOrder = 7;
    bolt.renderOrder = 8;

    // Lightweight splash flecks rising from impact
    const fleckCount = motion ? 7 : 3;
    const fleckMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.raygun.plasma,
      toneMapped: false,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    disposables.push(fleckMat);
    const flecks = [];
    for (let i = 0; i < fleckCount; i++) {
      const a = (i / fleckCount) * Math.PI * 2 + seedCounter * 0.41;
      const m = new T.Mesh(sparkGeo, fleckMat);
      m.position.copy(end);
      m.scale.setScalar(0.65 + (i % 3) * 0.25);
      group.add(m);
      flecks.push({
        mesh: m,
        vx: Math.cos(a) * (1.8 + (i % 3) * 0.65),
        vy: 1.4 + (i % 2) * 1.1,
        vz: Math.sin(a) * (1.8 + (i % 3) * 0.65)
      });
    }
    seedCounter++;

    group.add(bolt, ring, innerRing, disc);
    const travel = Math.min(0.11, Math.max(0.035, distLen / 82));
    const splashLife = 0.34;
    const life = travel + splashLife;

    flashLight(end, BO1_FX_COLORS.raygun.light, 26, 0.24, radius * 4.2);

    pushEffect({
      kind: 'raygun',
      obj: group,
      age: 0,
      life,
      update(e, dt) {
        e.age += dt;
        if (e.age < travel) {
          const u = e.age / travel;
          bolt.position.lerpVectors(start, end, u);
          bolt.visible = true;
          ring.visible = innerRing.visible = disc.visible = false;
          fleckMat.opacity = 0;
          return true;
        }
        bolt.visible = false;
        const s = Math.min(1, (e.age - travel) / splashLife);
        const fade = (1 - s) * (1 - s);
        const ease = 1 - Math.pow(1 - s, 2.4);

        ring.visible = innerRing.visible = disc.visible = true;
        ring.scale.setScalar(0.28 + radius * ease);
        innerRing.scale.setScalar(0.18 + radius * 0.66 * ease);
        disc.scale.setScalar(0.22 + radius * 0.56 * ease);

        ringMat.opacity = 0.78 * fade;
        innerRingMat.opacity = 0.58 * fade;
        discMat.opacity = 0.2 * fade;

        fleckMat.opacity = 0.8 * fade;
        const tSplash = e.age - travel;
        for (const f of flecks) {
          f.mesh.position.set(
            end.x + f.vx * tSplash,
            end.y + 0.1 + f.vy * tSplash - 2.4 * tSplash * tSplash,
            end.z + f.vz * tSplash
          );
          f.mesh.rotation.y += dt * 7;
        }
        return e.age < e.life;
      },
      dispose() {
        for (const d of disposables) d.dispose();
      }
    });
    return true;
  }

  /**
   * Wunderwaffe DG-2 jagged chain-lightning arc line between world positions.
   */
  function wunderwaffe(points, opts = {}) {
    if (!Array.isArray(points) || points.length < 2) return false;
    const nodes = points.map(p => normalizeVec3(p, new T.Vector3())).filter(Boolean);
    if (nodes.length < 2) return false;

    const group = new T.Group();
    const disposables = [];
    const segmentsPerHop = Math.max(4, Math.min(14, opts.segments ?? 8));
    const jitter = opts.jitter ?? 0.34;
    const life = opts.life ?? 0.26;
    const baseSeed = seedCounter++;

    const coreMat = new T.LineBasicMaterial({
      color: BO1_FX_COLORS.wunderwaffe.core,
      toneMapped: false,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    const outerMat = new T.LineBasicMaterial({
      color: BO1_FX_COLORS.wunderwaffe.arc,
      toneMapped: false,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    const sparkMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.wunderwaffe.outer,
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    disposables.push(coreMat, outerMat, sparkMat);

    const hopGeos = [];
    const sparks = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i], b = nodes[i + 1];
      const corePts = buildLightningPoints(a, b, segmentsPerHop, jitter, baseSeed + i * 17);
      const outerPts = buildLightningPoints(a, b, segmentsPerHop, jitter * 1.42, baseSeed + i * 31 + 7);
      const gCore = new T.BufferGeometry().setFromPoints(corePts);
      const gOuter = new T.BufferGeometry().setFromPoints(outerPts);
      disposables.push(gCore, gOuter);
      const lCore = new T.Line(gCore, coreMat);
      const lOuter = new T.Line(gOuter, outerMat);
      lCore.renderOrder = 8;
      lOuter.renderOrder = 7;
      group.add(lOuter, lCore);
      hopGeos.push({ a, b, gCore, gOuter, seed: baseSeed + i * 29 });

      if (i > 0) {
        const s = new T.Mesh(sparkGeo, sparkMat);
        s.position.copy(b);
        s.scale.setScalar(1.35);
        group.add(s);
        sparks.push(s);
      }
    }
    const endSpark = new T.Mesh(sparkGeo, sparkMat);
    endSpark.position.copy(nodes[nodes.length - 1]);
    endSpark.scale.setScalar(1.55);
    group.add(endSpark);
    sparks.push(endSpark);

    flashLight(nodes[nodes.length - 1], BO1_FX_COLORS.wunderwaffe.light, 24, 0.2, 13);

    let reseedTimer = 0;
    pushEffect({
      kind: 'wunderwaffe',
      obj: group,
      age: 0,
      life,
      update(e, dt) {
        e.age += dt;
        reseedTimer += dt;
        const u = Math.min(1, e.age / e.life);
        const flicker = motion ? (0.72 + 0.28 * Math.sin(e.age * 78)) : 1;
        const fade = (1 - u) * flicker;
        coreMat.opacity = 0.95 * fade;
        outerMat.opacity = 0.8 * fade;
        sparkMat.opacity = 0.9 * (1 - u);

        // Refresh jagged vertices briefly for authentic crackling electricity
        if (motion && reseedTimer > 0.055 && e.age < e.life * 0.8) {
          reseedTimer = 0;
          const tickSeed = Math.floor(e.age * 100) + baseSeed;
          for (const h of hopGeos) {
            const p1 = buildLightningPoints(h.a, h.b, segmentsPerHop, jitter, h.seed + tickSeed);
            const p2 = buildLightningPoints(h.a, h.b, segmentsPerHop, jitter * 1.45, h.seed + tickSeed + 13);
            h.gCore.setFromPoints(p1);
            h.gOuter.setFromPoints(p2);
          }
        }
        for (const s of sparks) {
          s.rotation.y += dt * 11;
          s.scale.setScalar(0.95 + (1 - u) * 0.85);
        }
        return e.age < e.life;
      },
      dispose() {
        for (const d of disposables) d.dispose();
      }
    });
    return true;
  }

  /**
   * Thundergun expanding compressed-air shockwave cone and staggered rings.
   * Keeps center opacity subtle so it never obscures the aiming reticle.
   */
  function thundergun(origin, dir, opts = {}) {
    const start = normalizeVec3(origin, new T.Vector3());
    if (!start) return false;
    const forward = normalizeVec3(dir, new T.Vector3()) ?? new T.Vector3(0, 0, -1);
    if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
    forward.normalize();

    const range = Math.max(3, Math.min(18, opts.range ?? 8.5));
    const life = opts.life ?? 0.36;
    const group = new T.Group();
    const disposables = [];

    group.position.copy(start);
    _quat.setFromUnitVectors(new T.Vector3(0, 0, 1), forward);
    group.quaternion.copy(_quat);

    const coneMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.thundergun.ring,
      toneMapped: false,
      transparent: true,
      opacity: 0.24,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    disposables.push(coneMat);

    const cone = new T.Mesh(coneGeo, coneMat);
    cone.scale.set(0.55, 0.55, 1.4);
    cone.renderOrder = 6;
    group.add(cone);

    const ringCount = 3;
    const rings = [];
    for (let i = 0; i < ringCount; i++) {
      const rMat = new T.MeshBasicMaterial({
        color: i === 0 ? BO1_FX_COLORS.thundergun.core : BO1_FX_COLORS.thundergun.mist,
        toneMapped: false,
        transparent: true,
        opacity: 0.52 - i * 0.1,
        side: T.DoubleSide,
        depthWrite: false,
        blending: T.AdditiveBlending
      });
      disposables.push(rMat);
      const mesh = new T.Mesh(shockRingGeo, rMat);
      mesh.renderOrder = 7;
      group.add(mesh);
      rings.push({ mesh, mat: rMat, delay: i * 0.08 });
    }

    _vA.copy(start).addScaledVector(forward, 1.1);
    flashLight(_vA, BO1_FX_COLORS.thundergun.light, 16, 0.16, 9);

    pushEffect({
      kind: 'thundergun',
      obj: group,
      age: 0,
      life,
      update(e, dt) {
        e.age += dt;
        const u = Math.min(1, e.age / e.life);
        const ease = 1 - Math.pow(1 - u, 2.2);
        const spread = 0.5 + ease * range * 0.42;
        cone.scale.set(spread * 0.86, spread * 0.86, 1.1 + ease * range * 0.85);
        // Subtle cone so crosshair visibility stays crisp
        coneMat.opacity = 0.18 * (1 - u) * (1 - u);

        for (const r of rings) {
          const ru = Math.max(0, Math.min(1, (u - r.delay) / (1 - r.delay)));
          if (ru <= 0) {
            r.mesh.visible = false;
            continue;
          }
          r.mesh.visible = true;
          const rEase = 1 - Math.pow(1 - ru, 2);
          r.mesh.position.z = 0.8 + rEase * range;
          r.mesh.scale.setScalar(0.32 + rEase * range * 0.42);
          r.mat.opacity = 0.48 * (1 - ru) * (1 - ru);
        }
        return e.age < e.life;
      },
      dispose() {
        for (const d of disposables) d.dispose();
      }
    });
    return true;
  }

  /**
   * Winter's Howl / Freezegun cryo frost shard burst + expanding frost ring.
   */
  function freezegun(origin, dir, opts = {}) {
    const start = normalizeVec3(origin, new T.Vector3());
    if (!start) return false;
    const forward = normalizeVec3(dir, new T.Vector3()) ?? new T.Vector3(0, 0, -1);
    if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
    forward.normalize();

    const count = Math.max(6, Math.min(26, opts.count ?? (motion ? 16 : 6)));
    const range = Math.max(2, Math.min(14, opts.range ?? 6.5));
    const life = opts.life ?? 0.48;
    const group = new T.Group();
    const disposables = [];

    const shardMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.freezegun.shard,
      toneMapped: false,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    const coreShardMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.freezegun.core,
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    const ringMat = new T.MeshBasicMaterial({
      color: BO1_FX_COLORS.freezegun.frost,
      toneMapped: false,
      transparent: true,
      opacity: 0.52,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    disposables.push(shardMat, coreShardMat, ringMat);

    const refUp = Math.abs(forward.y) > 0.9 ? _vB.set(1, 0, 0) : _vUp;
    _vRight.crossVectors(forward, refUp).normalize();
    _vOrtho.crossVectors(_vRight, forward).normalize();

    const shards = [];
    let s = (seedCounter++ * 7919) | 0;
    const rand = () => {
      s = (s * 1664525 + 1013904223) | 0;
      return (s >>> 0) / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const m = new T.Mesh(shardGeo, i % 3 === 0 ? coreShardMat : shardMat);
      m.position.copy(start);
      const scale = 0.55 + rand() * 0.95;
      m.scale.set(scale * 0.65, scale * 1.9, scale * 0.65);
      m.renderOrder = 7;
      group.add(m);

      const angle = rand() * Math.PI * 2;
      const spread = 0.14 + rand() * 0.48;
      const speed = (range / life) * (0.55 + rand() * 0.65);
      const vel = forward.clone()
        .addScaledVector(_vRight, Math.cos(angle) * spread)
        .addScaledVector(_vOrtho, Math.sin(angle) * spread)
        .normalize()
        .multiplyScalar(speed);
      shards.push({
        mesh: m,
        vx: vel.x,
        vy: vel.y,
        vz: vel.z,
        spin: 3.5 + rand() * 6.5
      });
    }

    const ring = new T.Mesh(shockRingGeo, ringMat);
    ring.position.copy(start).addScaledVector(forward, 0.55);
    _quat.setFromUnitVectors(new T.Vector3(0, 0, 1), forward);
    ring.quaternion.copy(_quat);
    ring.renderOrder = 6;
    group.add(ring);

    flashLight(start, BO1_FX_COLORS.freezegun.light, 16, 0.18, 9);

    pushEffect({
      kind: 'freezegun',
      obj: group,
      age: 0,
      life,
      update(e, dt) {
        e.age += dt;
        const u = Math.min(1, e.age / e.life);
        const fade = (1 - u) * (1 - u);
        shardMat.opacity = 0.85 * fade;
        coreShardMat.opacity = 0.92 * fade;
        ringMat.opacity = 0.48 * fade;

        ring.position.addScaledVector(forward, dt * range * 1.45);
        ring.scale.setScalar(0.28 + u * range * 0.36);

        for (const sh of shards) {
          sh.mesh.position.x += sh.vx * dt;
          sh.mesh.position.y += (sh.vy - e.age * 1.6) * dt;
          sh.mesh.position.z += sh.vz * dt;
          sh.mesh.rotation.x += sh.spin * dt;
          sh.mesh.rotation.z += sh.spin * 0.7 * dt;
          sh.vx *= Math.exp(-2.1 * dt);
          sh.vz *= Math.exp(-2.1 * dt);
        }
        return e.age < e.life;
      },
      dispose() {
        for (const d of disposables) d.dispose();
      }
    });
    return true;
  }

  /**
   * Dispatch a Wonder Weapon effect from a combat event payload.
   */
  function trigger(ev, originFallback, opts = {}) {
    if (!ev) return false;
    const key = ev.gun || ev.weapon || ev.kind || ev.type;
    const origin = ev.from || ev.origin || originFallback;
    if (key === 'raygun') {
      return raygun(origin, ev.point || ev.to, { radius: ev.radius ?? opts.radius });
    }
    if (key === 'wunderwaffe') {
      if (Array.isArray(ev.chain) && ev.chain.length >= 2) {
        return wunderwaffe(ev.chain, opts);
      }
      if (Array.isArray(ev.points) && ev.points.length >= 2) {
        return wunderwaffe(ev.points, opts);
      }
      if (origin && ev.point) {
        return wunderwaffe([origin, ev.point], opts);
      }
      return false;
    }
    if (key === 'thundergun') {
      let dir = ev.dir;
      if (!dir && origin && ev.point) {
        const a = normalizeVec3(origin, _vA);
        const b = normalizeVec3(ev.point, _vB);
        if (a && b) dir = b.clone().sub(a).normalize();
      }
      return thundergun(origin || ev.point, dir, { range: ev.range ?? opts.range });
    }
    if (key === 'freezegun') {
      let dir = ev.dir;
      if (!dir && origin && ev.point) {
        const a = normalizeVec3(origin, _vA);
        const b = normalizeVec3(ev.point, _vB);
        if (a && b) dir = b.clone().sub(a).normalize();
      }
      return freezegun(origin || ev.point, dir, { range: ev.range ?? opts.range });
    }
    return false;
  }

  /**
   * Advance all active effects and decay pooled point lights.
   * Call once per frame with frame delta `dt` (in seconds).
   */
  function tick(dt, nextMotion) {
    if (typeof nextMotion === 'number') motion = Math.max(0, Math.min(1, nextMotion));
    if (!Number.isFinite(dt) || dt <= 0) return;
    const step = Math.min(0.1, dt);

    for (const slot of lights) {
      if (slot.light.intensity <= 0) continue;
      slot.age += step;
      if (slot.age >= slot.life) {
        slot.light.intensity = 0;
      } else {
        const f = 1 - slot.age / slot.life;
        slot.light.intensity = slot.peak * f * f;
      }
    }

    for (let i = active.length - 1; i >= 0; i--) {
      const entry = active[i];
      if (!entry.update(entry, step)) {
        active.splice(i, 1);
        cleanupEntry(entry);
      }
    }
  }

  function reset() {
    while (active.length) cleanupEntry(active.pop());
    for (const slot of lights) {
      slot.light.intensity = 0;
      slot.age = slot.life = slot.peak = 0;
    }
  }

  function dispose() {
    reset();
    root.parent?.remove(root);
    for (const g of [boltGeo, boltHaloGeo, ringGeo, discGeo, shockRingGeo, coneGeo, shardGeo, sparkGeo]) {
      g.dispose();
    }
  }

  function stats() {
    let bolts = 0, arcs = 0, shockwaves = 0, shards = 0;
    for (const e of active) {
      if (e.kind === 'raygun') bolts++;
      else if (e.kind === 'wunderwaffe') arcs++;
      else if (e.kind === 'thundergun') shockwaves++;
      else if (e.kind === 'freezegun') shards++;
    }
    return {
      active: active.length,
      bolts,
      arcs,
      shockwaves,
      shards,
      activeLights: lights.filter(s => s.light.intensity > 0).length
    };
  }

  return {
    root,
    raygun,
    wunderwaffe,
    thundergun,
    freezegun,
    papAura: createPapAura,
    trigger,
    tick,
    reset,
    dispose,
    stats
  };
}
