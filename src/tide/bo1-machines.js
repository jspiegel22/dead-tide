import * as T from 'three';

/**
 * Classic BO1 Zombies machine & drop color palettes.
 * Used by procedural Three.js builders in `createBo1Machines`.
 */
export const BO1_MACHINE_COLORS = {
  juggernog: { body: 0x9e1b24, accent: 0xf2e6d0, glow: 0xff3b47 },
  speed_cola: { body: 0x166e3d, accent: 0xdff5e6, glow: 0x3dff8a },
  quick_revive: { body: 0x1552a8, accent: 0xdcf0ff, glow: 0x45bcff },
  double_tap: { body: 0xb37412, accent: 0xfff1cf, glow: 0xffcf45 },
  pap: { body: 0x2a2f38, trim: 0x9e8348, cyan: 0x3ef2ff, violet: 0xb85cff },
  box: { wood: 0x5c3e26, slat: 0x472f1c, brass: 0xc29a48, cyan: 0x4ce8ff, gold: 0xffcf55 },
  power: { metal: 0x3c434a, off: 0xff3333, on: 0x3dff7a },
  wallBuy: { slate: 0x14181e, frame: 0x383e46, chalk: 0x8ef5ff },
  door: {
    wood: 0x523620,
    plank: 0x3c2716,
    steel: 0x2e343c,
    lockBar: 0xff5e2b,
    lockGlow: 0xff3b30,
    amber: 0xffb038,
    slate: 0x14181e,
    frame: 0x3f4650
  },
  drops: {
    max_ammo: 0x38ff7a,
    insta_kill: 0xff4252,
    double_points: 0xffd245,
    nuke: 0xffb32b,
    carpenter: 0x4cd8ff
  }
};

const _colorA = new T.Color();
const _colorB = new T.Color();

function makeMat(props) {
  return new T.MeshStandardMaterial(props);
}

function makeGlowMat(color, opacity = 0.9, extra = {}) {
  return new T.MeshBasicMaterial({
    color,
    transparent: opacity < 1 || !!extra.transparent,
    opacity,
    toneMapped: false,
    ...extra
  });
}

function safePos(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const x = Number(obj.x);
  const z = Number(obj.z);
  const y = Number.isFinite(obj.y) ? obj.y : Number.isFinite(obj.floor) ? obj.floor : 0;
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
  return { x, y, z, yaw: Number.isFinite(obj.yaw) ? obj.yaw : 0 };
}

function buildMysteryBox() {
  const group = new T.Group();
  group.name = 'bo1-mystery-box';
  const c = BO1_MACHINE_COLORS.box;

  const woodMat = makeMat({ color: c.wood, roughness: 0.86, metalness: 0.06 });
  const slatMat = makeMat({ color: c.slat, roughness: 0.9, metalness: 0.05 });
  const brassMat = makeMat({ color: c.brass, roughness: 0.34, metalness: 0.82 });

  // Main weathered wooden crate body
  const base = new T.Mesh(new T.BoxGeometry(1.75, 0.72, 0.78), woodMat);
  base.position.y = 0.36;
  group.add(base);

  // Horizontal reinforcement slats
  for (const sy of [0.16, 0.54]) {
    const slat = new T.Mesh(new T.BoxGeometry(1.81, 0.075, 0.83), slatMat);
    slat.position.y = sy;
    group.add(slat);
  }

  // Brass corner brackets & top rim trim
  const trim = new T.Mesh(new T.BoxGeometry(1.82, 0.06, 0.84), brassMat);
  trim.position.y = 0.72;
  group.add(trim);
  for (const sx of [-0.84, 0.84]) {
    for (const sz of [-0.36, 0.36]) {
      const post = new T.Mesh(new T.BoxGeometry(0.08, 0.74, 0.08), brassMat);
      post.position.set(sx, 0.37, sz);
      group.add(post);
    }
  }
  // Front latch plate
  const latch = new T.Mesh(new T.BoxGeometry(0.18, 0.14, 0.05), brassMat);
  latch.position.set(0, 0.62, 0.415);
  group.add(latch);

  // Hinged lid (tilts open slightly when spinning / ready)
  const lidPivot = new T.Group();
  lidPivot.position.set(0, 0.72, -0.39);
  const lid = new T.Mesh(new T.BoxGeometry(1.78, 0.1, 0.8), slatMat);
  lid.position.set(0, 0.05, 0.39);
  lidPivot.add(lid);
  const lidTrim = new T.Mesh(new T.BoxGeometry(1.82, 0.04, 0.84), brassMat);
  lidTrim.position.set(0, 0.08, 0.39);
  lidPivot.add(lidTrim);
  group.add(lidPivot);

  // Inner glowing seam visible when lid cracks open
  const innerGlowMat = makeGlowMat(c.gold, 0.55, {
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const innerGlow = new T.Mesh(new T.PlaneGeometry(1.58, 0.6), innerGlowMat);
  innerGlow.rotation.x = -Math.PI / 2;
  innerGlow.position.y = 0.735;
  group.add(innerGlow);

  // Pulsing sky light beam rising above the Mystery Box
  const beamMat = makeGlowMat(c.cyan, 0.22, {
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const beam = new T.Mesh(new T.CylinderGeometry(0.42, 0.28, 22, 16, 1, true), beamMat);
  beam.position.y = 11.7;
  group.add(beam);

  const coreBeamMat = makeGlowMat(c.gold, 0.32, {
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const coreBeam = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 22, 12, 1, true), coreBeamMat);
  coreBeam.position.y = 11.7;
  group.add(coreBeam);

  // Subtle floating weapon silhouette shown while spinning or ready
  const silhouette = new T.Group();
  silhouette.position.set(0, 1.18, 0);
  const silMat = makeGlowMat(0xe8fbff, 0.88, {
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const silBody = new T.Mesh(new T.BoxGeometry(0.86, 0.14, 0.08), silMat);
  const silBarrel = new T.Mesh(new T.BoxGeometry(0.55, 0.055, 0.055), silMat);
  silBarrel.position.set(0.56, 0.025, 0);
  const silGrip = new T.Mesh(new T.BoxGeometry(0.08, 0.18, 0.06), silMat);
  silGrip.position.set(-0.22, -0.14, 0);
  silGrip.rotation.z = -0.25;
  const silMag = new T.Mesh(new T.BoxGeometry(0.075, 0.16, 0.055), silMat);
  silMag.position.set(0.08, -0.13, 0);
  silMag.rotation.z = 0.2;
  silhouette.add(silBody, silBarrel, silGrip, silMag);
  silhouette.visible = false;
  group.add(silhouette);

  group.visible = false;
  return {
    group,
    lidPivot,
    beamMat,
    coreBeamMat,
    innerGlowMat,
    silhouette,
    silMat,
    beam,
    coreBeam
  };
}

function buildPerkMachine(id) {
  const palette = BO1_MACHINE_COLORS[id] || BO1_MACHINE_COLORS.juggernog;
  const group = new T.Group();
  group.name = `bo1-perk-${id}`;

  const bodyMat = makeMat({ color: palette.body, roughness: 0.42, metalness: 0.45 });
  const trimMat = makeMat({ color: palette.accent, roughness: 0.35, metalness: 0.3 });
  const darkMat = makeMat({ color: 0x1a1e24, roughness: 0.72, metalness: 0.35 });
  const marqueeMat = makeMat({
    color: palette.glow,
    emissive: palette.glow,
    emissiveIntensity: 0.15,
    roughness: 0.25,
    metalness: 0.1
  });
  const stripMat = makeGlowMat(palette.glow, 0.22, {
    blending: T.AdditiveBlending,
    depthWrite: false
  });

  // Ground plinth
  const plinth = new T.Mesh(new T.BoxGeometry(1.06, 0.16, 0.88), darkMat);
  plinth.position.y = 0.08;
  group.add(plinth);

  // Main tall cabinet
  const cabinet = new T.Mesh(new T.BoxGeometry(0.96, 1.88, 0.76), bodyMat);
  cabinet.position.y = 1.1;
  group.add(cabinet);

  // Recessed dark dispenser bay
  const bay = new T.Mesh(new T.BoxGeometry(0.62, 0.34, 0.12), darkMat);
  bay.position.set(0, 0.62, 0.35);
  group.add(bay);

  // Front bottle / glass display panel
  const display = new T.Mesh(new T.BoxGeometry(0.68, 0.48, 0.06), trimMat);
  display.position.set(0, 1.24, 0.37);
  group.add(display);

  // Glowing side accent strips
  for (const sx of [-0.46, 0.46]) {
    const strip = new T.Mesh(new T.BoxGeometry(0.05, 1.65, 0.06), stripMat);
    strip.position.set(sx, 1.12, 0.37);
    group.add(strip);
  }

  // Distinct glowing top marquee
  const marqueeHousing = new T.Mesh(new T.BoxGeometry(1.02, 0.36, 0.82), darkMat);
  marqueeHousing.position.y = 2.12;
  group.add(marqueeHousing);

  const marquee = new T.Mesh(new T.BoxGeometry(0.88, 0.24, 0.86), marqueeMat);
  marquee.position.y = 2.12;
  group.add(marquee);

  // Subtle top halo ring for quick readability at range
  const haloMat = makeGlowMat(palette.glow, 0.08, {
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const halo = new T.Mesh(new T.RingGeometry(0.55, 0.72, 24), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.04;
  group.add(halo);

  // Distinct silhouette topper per perk
  if (id === 'juggernog') {
    const cap = new T.Mesh(new T.CylinderGeometry(0.28, 0.34, 0.18, 12), trimMat);
    cap.position.y = 2.38;
    group.add(cap);
  } else if (id === 'speed_cola') {
    const cap = new T.Mesh(new T.BoxGeometry(0.7, 0.16, 0.56), trimMat);
    cap.position.y = 2.38;
    group.add(cap);
  } else if (id === 'quick_revive') {
    const orb = new T.Mesh(new T.OctahedronGeometry(0.18, 0), marqueeMat);
    orb.position.y = 2.48;
    group.add(orb);
  } else if (id === 'double_tap') {
    const left = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.26, 8), trimMat);
    const right = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.26, 8), trimMat);
    left.position.set(-0.14, 2.42, 0);
    right.position.set(0.14, 2.42, 0);
    group.add(left, right);
  }

  group.visible = false;
  return {
    id,
    group,
    marqueeMat,
    stripMat,
    haloMat,
    alwaysOn: id === 'quick_revive'
  };
}

function buildPackAPunch() {
  const c = BO1_MACHINE_COLORS.pap;
  const group = new T.Group();
  group.name = 'bo1-pack-a-punch';

  const metalMat = makeMat({ color: c.body, roughness: 0.38, metalness: 0.78 });
  const trimMat = makeMat({ color: c.trim, roughness: 0.34, metalness: 0.74 });
  const darkMat = makeMat({ color: 0x101318, roughness: 0.75, metalness: 0.4 });

  // Heavy base pedestal
  const base = new T.Mesh(new T.BoxGeometry(1.72, 0.92, 1.05), metalMat);
  base.position.y = 0.46;
  group.add(base);

  // Ornate upper gunmetal housing
  const upper = new T.Mesh(new T.BoxGeometry(1.48, 0.96, 0.88), metalMat);
  upper.position.y = 1.4;
  group.add(upper);

  // Arched brass crown
  const crown = new T.Mesh(new T.CylinderGeometry(0.72, 0.72, 0.92, 16, 1, false, 0, Math.PI), trimMat);
  crown.rotation.z = Math.PI / 2;
  crown.rotation.y = Math.PI / 2;
  crown.position.y = 1.88;
  group.add(crown);

  // Side coil pillars
  for (const sx of [-0.82, 0.82]) {
    const pillar = new T.Mesh(new T.CylinderGeometry(0.11, 0.14, 1.75, 10), trimMat);
    pillar.position.set(sx, 0.96, 0.25);
    group.add(pillar);
  }

  // Dark recessed upgrade slot
  const slot = new T.Mesh(new T.BoxGeometry(0.84, 0.38, 0.14), darkMat);
  slot.position.set(0, 1.24, 0.42);
  group.add(slot);

  // Inner glowing portal plate
  const portalMat = makeGlowMat(c.cyan, 0.7, {
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const portal = new T.Mesh(new T.PlaneGeometry(0.74, 0.28), portalMat);
  portal.position.set(0, 1.24, 0.495);
  group.add(portal);

  // Rotating cyan ↔ violet energy ring
  const ringMat = makeGlowMat(c.violet, 0.85, {
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const ring = new T.Mesh(new T.TorusGeometry(0.54, 0.042, 10, 32), ringMat);
  ring.position.set(0, 1.28, 0.6);
  group.add(ring);

  const ringInnerMat = makeGlowMat(c.cyan, 0.65, {
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const ringInner = new T.Mesh(new T.TorusGeometry(0.36, 0.025, 8, 24), ringInnerMat);
  ringInner.position.set(0, 1.28, 0.6);
  group.add(ringInner);

  group.visible = false;
  return { group, ring, ringInner, ringMat, ringInnerMat, portalMat };
}

function buildPowerSwitch() {
  const c = BO1_MACHINE_COLORS.power;
  const group = new T.Group();
  group.name = 'bo1-power-switch';

  const metalMat = makeMat({ color: c.metal, roughness: 0.48, metalness: 0.68 });
  const darkMat = makeMat({ color: 0x1b1f24, roughness: 0.72, metalness: 0.45 });
  const handleMat = makeMat({ color: 0xc9262e, roughness: 0.4, metalness: 0.2 });

  // Vertical backing post so switch is readable even in open yards
  const post = new T.Mesh(new T.BoxGeometry(0.18, 2.2, 0.18), darkMat);
  post.position.set(0, 1.1, -0.14);
  group.add(post);

  // Industrial switch box
  const box = new T.Mesh(new T.BoxGeometry(0.54, 0.82, 0.28), metalMat);
  box.position.set(0, 1.38, 0);
  group.add(box);

  // Animated lever arm
  const leverPivot = new T.Group();
  leverPivot.position.set(0.27, 1.4, 0.02);
  const arm = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.44, 8), metalMat);
  arm.position.set(0.08, 0.22, 0);
  const grip = new T.Mesh(new T.CylinderGeometry(0.052, 0.048, 0.18, 10), handleMat);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(0.12, 0.44, 0);
  leverPivot.add(arm, grip);
  group.add(leverPivot);

  // Red/green status beacon above box
  const beaconMat = makeMat({
    color: c.off,
    emissive: c.off,
    emissiveIntensity: 1.4,
    roughness: 0.2
  });
  const beaconBase = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.08, 12), darkMat);
  beaconBase.position.set(0, 1.84, 0);
  const beacon = new T.Mesh(new T.SphereGeometry(0.1, 14, 10), beaconMat);
  beacon.position.set(0, 1.94, 0);
  group.add(beaconBase, beacon);

  const haloMat = makeGlowMat(c.off, 0.28, {
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const halo = new T.Mesh(new T.SphereGeometry(0.24, 12, 10), haloMat);
  halo.position.set(0, 1.94, 0);
  group.add(halo);

  group.visible = false;
  return { group, leverPivot, beaconMat, haloMat };
}

function buildWallBuyPlaque(id) {
  const c = BO1_MACHINE_COLORS.wallBuy;
  const group = new T.Group();
  group.name = `bo1-wallbuy-${id}`;

  const slateMat = makeMat({ color: c.slate, roughness: 0.85, metalness: 0.12 });
  const frameMat = makeMat({ color: c.frame, roughness: 0.5, metalness: 0.6 });
  const chalkMat = makeGlowMat(c.chalk, 0.78, {
    blending: T.AdditiveBlending,
    depthWrite: false
  });

  // Dark slate backing
  const slate = new T.Mesh(new T.BoxGeometry(1.42, 0.68, 0.06), slateMat);
  slate.position.y = 1.48;
  group.add(slate);

  // Outer metal frame
  const topBar = new T.Mesh(new T.BoxGeometry(1.48, 0.05, 0.085), frameMat);
  topBar.position.set(0, 1.83, 0);
  const botBar = new T.Mesh(new T.BoxGeometry(1.48, 0.05, 0.085), frameMat);
  botBar.position.set(0, 1.13, 0);
  const leftBar = new T.Mesh(new T.BoxGeometry(0.05, 0.74, 0.085), frameMat);
  leftBar.position.set(-0.72, 1.48, 0);
  const rightBar = new T.Mesh(new T.BoxGeometry(0.05, 0.74, 0.085), frameMat);
  rightBar.position.set(0.72, 1.48, 0);
  group.add(topBar, botBar, leftBar, rightBar);

  // Glowing chalk border trim
  const chalkTop = new T.Mesh(new T.PlaneGeometry(1.3, 0.022), chalkMat);
  chalkTop.position.set(0, 1.76, 0.036);
  const chalkBot = new T.Mesh(new T.PlaneGeometry(1.3, 0.022), chalkMat);
  chalkBot.position.set(0, 1.2, 0.036);
  const chalkL = new T.Mesh(new T.PlaneGeometry(0.022, 0.56), chalkMat);
  chalkL.position.set(-0.64, 1.48, 0.036);
  const chalkR = new T.Mesh(new T.PlaneGeometry(0.022, 0.56), chalkMat);
  chalkR.position.set(0.64, 1.48, 0.036);
  group.add(chalkTop, chalkBot, chalkL, chalkR);

  // Stylized chalk weapon outline
  const gunBody = new T.Mesh(new T.PlaneGeometry(0.76, 0.1), chalkMat);
  gunBody.position.set(-0.04, 1.5, 0.038);
  const gunBarrel = new T.Mesh(new T.PlaneGeometry(0.36, 0.042), chalkMat);
  gunBarrel.position.set(0.42, 1.52, 0.038);
  const gunMag = new T.Mesh(new T.PlaneGeometry(0.06, 0.14), chalkMat);
  gunMag.position.set(0.06, 1.38, 0.038);
  group.add(gunBody, gunBarrel, gunMag);

  group.visible = false;
  return { id, group, chalkMat };
}

function buildDoorMesh(door) {
  const c = BO1_MACHINE_COLORS.door;
  const id = door?.id != null ? String(door.id) : 'door';
  const group = new T.Group();
  group.name = `bo1-door-${id}`;

  const panel = new T.Group();
  group.add(panel);

  const fadeMats = [];
  const track = (mat, baseOpacity = 1) => {
    fadeMats.push({ mat, baseOpacity });
    return mat;
  };

  const woodMat = track(makeMat({
    color: c.wood,
    roughness: 0.88,
    metalness: 0.05,
    transparent: true,
    opacity: 1
  }), 1);
  const plankMat = track(makeMat({
    color: c.plank,
    roughness: 0.92,
    metalness: 0.04,
    transparent: true,
    opacity: 1
  }), 1);
  const steelMat = track(makeMat({
    color: c.steel,
    roughness: 0.48,
    metalness: 0.72,
    transparent: true,
    opacity: 1
  }), 1);
  const slateMat = track(makeMat({
    color: c.slate,
    roughness: 0.86,
    metalness: 0.14,
    transparent: true,
    opacity: 1
  }), 1);
  const frameMat = track(makeMat({
    color: c.frame,
    roughness: 0.46,
    metalness: 0.65,
    transparent: true,
    opacity: 1
  }), 1);

  const lockBarMat = track(makeMat({
    color: c.lockBar,
    emissive: c.lockGlow,
    emissiveIntensity: 1.2,
    roughness: 0.28,
    metalness: 0.35,
    transparent: true,
    opacity: 1
  }), 1);
  const lockAuraMat = track(makeGlowMat(c.lockGlow, 0.28, {
    blending: T.AdditiveBlending,
    depthWrite: false
  }), 0.28);
  const plaqueGlowMat = track(makeGlowMat(c.amber, 0.85, {
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false
  }), 0.85);

  // Heavy vertical steel side posts spanning ~3.0m wide x 2.4m tall
  for (const sx of [-1.43, 1.43]) {
    const post = new T.Mesh(new T.BoxGeometry(0.14, 2.42, 0.2), steelMat);
    post.position.set(sx, 1.21, 0);
    panel.add(post);
  }
  // Top lintel & ground threshold steel rails
  const topRail = new T.Mesh(new T.BoxGeometry(3.0, 0.14, 0.18), steelMat);
  topRail.position.set(0, 2.35, 0);
  const botRail = new T.Mesh(new T.BoxGeometry(3.0, 0.12, 0.2), steelMat);
  botRail.position.set(0, 0.06, 0);
  panel.add(topRail, botRail);

  // Vertical steel reinforcement straps
  for (const sx of [-0.72, 0.72]) {
    const strap = new T.Mesh(new T.BoxGeometry(0.09, 2.26, 0.16), steelMat);
    strap.position.set(sx, 1.2, 0);
    panel.add(strap);
  }

  // Heavy angled horizontal timber barricade slats
  const slatConfigs = [
    { y: 0.44, z: 0.03, rotZ: 0.035, h: 0.28, mat: woodMat },
    { y: 0.9, z: -0.02, rotZ: -0.04, h: 0.26, mat: plankMat },
    { y: 1.48, z: 0.025, rotZ: 0.03, h: 0.28, mat: woodMat },
    { y: 1.98, z: -0.02, rotZ: -0.032, h: 0.27, mat: plankMat }
  ];
  for (const sc of slatConfigs) {
    const slat = new T.Mesh(new T.BoxGeometry(2.88, sc.h, 0.085), sc.mat);
    slat.position.set(0, sc.y, sc.z);
    slat.rotation.z = sc.rotZ;
    panel.add(slat);
  }

  // Heavy diagonal timber-and-steel cross-braces
  const braceA = new T.Mesh(new T.BoxGeometry(3.32, 0.18, 0.075), plankMat);
  braceA.position.set(0, 1.2, 0.075);
  braceA.rotation.z = 0.63;
  const braceB = new T.Mesh(new T.BoxGeometry(3.32, 0.16, 0.075), woodMat);
  braceB.position.set(0, 1.2, -0.075);
  braceB.rotation.z = -0.63;
  panel.add(braceA, braceB);

  // Glowing amber/crimson lock bar across the center
  const lockBar = new T.Mesh(new T.BoxGeometry(2.74, 0.1, 0.22), lockBarMat);
  lockBar.position.set(0, 1.18, 0);
  panel.add(lockBar);

  const lockAura = new T.Mesh(new T.BoxGeometry(2.82, 0.22, 0.3), lockAuraMat);
  lockAura.position.set(0, 1.18, 0);
  panel.add(lockAura);

  // Side steel lock-bar end clamps
  for (const sx of [-1.36, 1.36]) {
    const clamp = new T.Mesh(new T.BoxGeometry(0.16, 0.22, 0.28), frameMat);
    clamp.position.set(sx, 1.18, 0);
    panel.add(clamp);
  }

  // Dual-faced framed dark chalk plaque with glowing lock icon
  for (const dir of [1, -1]) {
    const zBase = dir * 0.135;
    const plaque = new T.Group();
    plaque.position.set(0, 1.22, zBase);
    if (dir === -1) plaque.rotation.y = Math.PI;

    const backing = new T.Mesh(new T.BoxGeometry(0.92, 0.56, 0.04), slateMat);
    plaque.add(backing);

    const fTop = new T.Mesh(new T.BoxGeometry(0.98, 0.045, 0.06), frameMat);
    fTop.position.set(0, 0.29, 0);
    const fBot = new T.Mesh(new T.BoxGeometry(0.98, 0.045, 0.06), frameMat);
    fBot.position.set(0, -0.29, 0);
    const fLeft = new T.Mesh(new T.BoxGeometry(0.045, 0.62, 0.06), frameMat);
    fLeft.position.set(-0.47, 0, 0);
    const fRight = new T.Mesh(new T.BoxGeometry(0.045, 0.62, 0.06), frameMat);
    fRight.position.set(0.47, 0, 0);
    plaque.add(fTop, fBot, fLeft, fRight);

    // Chalk border trim
    const cTop = new T.Mesh(new T.PlaneGeometry(0.8, 0.02), plaqueGlowMat);
    cTop.position.set(0, 0.21, 0.024);
    const cBot = new T.Mesh(new T.PlaneGeometry(0.8, 0.02), plaqueGlowMat);
    cBot.position.set(0, -0.21, 0.024);
    const cLeft = new T.Mesh(new T.PlaneGeometry(0.02, 0.44), plaqueGlowMat);
    cLeft.position.set(-0.4, 0, 0.024);
    const cRight = new T.Mesh(new T.PlaneGeometry(0.02, 0.44), plaqueGlowMat);
    cRight.position.set(0.4, 0, 0.024);
    plaque.add(cTop, cBot, cLeft, cRight);

    // Glowing chalk padlock emblem
    const lockBody = new T.Mesh(new T.PlaneGeometry(0.24, 0.19), plaqueGlowMat);
    lockBody.position.set(0, -0.055, 0.026);
    const shackle = new T.Mesh(new T.TorusGeometry(0.085, 0.018, 6, 16, Math.PI), plaqueGlowMat);
    shackle.position.set(0, 0.04, 0.026);
    const keyhole = new T.Mesh(new T.PlaneGeometry(0.04, 0.075), slateMat);
    keyhole.position.set(0, -0.06, 0.03);
    plaque.add(lockBody, shackle, keyhole);

    panel.add(plaque);
  }

  const initialOpen = !!door?.open;
  group.visible = !initialOpen;
  return {
    id,
    group,
    panel,
    lockBarMat,
    lockAuraMat,
    plaqueGlowMat,
    fadeMats,
    openProgress: initialOpen ? 1 : 0
  };
}

function buildDropMesh(kind) {
  const color = BO1_MACHINE_COLORS.drops[kind] ?? 0xffe066;
  const group = new T.Group();
  group.name = `bo1-drop-${kind}`;

  const mat = makeGlowMat(color, 0.95);
  const auraMat = makeGlowMat(color, 0.24, {
    blending: T.AdditiveBlending,
    depthWrite: false
  });

  if (kind === 'max_ammo') {
    const crate = new T.Mesh(new T.BoxGeometry(0.46, 0.3, 0.3), mat);
    const band = new T.Mesh(new T.BoxGeometry(0.5, 0.06, 0.34), makeGlowMat(0xffffff, 0.9));
    band.position.y = 0.03;
    group.add(crate, band);
  } else if (kind === 'insta_kill') {
    const skull = new T.Mesh(new T.OctahedronGeometry(0.24, 1), mat);
    skull.scale.set(0.95, 1.15, 0.85);
    const jaw = new T.Mesh(new T.BoxGeometry(0.2, 0.14, 0.18), mat);
    jaw.position.y = -0.18;
    group.add(skull, jaw);
  } else if (kind === 'double_points') {
    const coin = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.08, 16), mat);
    coin.rotation.x = Math.PI / 2;
    const bar1 = new T.Mesh(new T.BoxGeometry(0.08, 0.32, 0.11), makeGlowMat(0xffffff, 0.92));
    bar1.rotation.z = 0.65;
    const bar2 = new T.Mesh(new T.BoxGeometry(0.08, 0.32, 0.11), makeGlowMat(0xffffff, 0.92));
    bar2.rotation.z = -0.65;
    group.add(coin, bar1, bar2);
  } else if (kind === 'nuke') {
    const core = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), mat);
    const r1 = new T.Mesh(new T.TorusGeometry(0.32, 0.032, 8, 20), mat);
    const r2 = new T.Mesh(new T.TorusGeometry(0.32, 0.032, 8, 20), mat);
    r1.rotation.x = Math.PI / 3;
    r2.rotation.set(Math.PI / 3, Math.PI / 2, 0);
    group.add(core, r1, r2);
  } else if (kind === 'carpenter') {
    const plank = new T.Mesh(new T.BoxGeometry(0.56, 0.12, 0.1), mat);
    plank.rotation.z = 0.45;
    const head = new T.Mesh(new T.BoxGeometry(0.26, 0.12, 0.16), makeGlowMat(0xe8fbff, 0.92));
    head.position.set(0.14, 0.14, 0);
    head.rotation.z = -0.7;
    group.add(plank, head);
  } else {
    group.add(new T.Mesh(new T.OctahedronGeometry(0.24, 0), mat));
  }

  const aura = new T.Mesh(new T.SphereGeometry(0.46, 12, 10), auraMat);
  group.add(aura);

  return { group, kind, aura };
}

function disposeObject(obj) {
  const seenGeo = new Set();
  const seenMat = new Set();
  obj.traverse(node => {
    if (node.geometry && !seenGeo.has(node.geometry)) {
      seenGeo.add(node.geometry);
      node.geometry.dispose();
    }
    const mats = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
    for (const m of mats) {
      if (!seenMat.has(m)) {
        seenMat.add(m);
        m.dispose();
      }
    }
  });
}

function normalizeList(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (typeof input === 'object') {
    return Object.entries(input).map(([key, val]) =>
      val && typeof val === 'object' ? { id: key, ...val } : null
    ).filter(Boolean);
  }
  return [];
}

/**
 * Creates the procedural Classic BO1 Zombies machine, wall-buy, power-switch,
 * and floating power-up drop renderer. Safe no-op when `bo1State` is null/omitted.
 */
export function createBo1Machines(scene) {
  const root = new T.Group();
  root.name = 'bo1-machines-root';
  root.visible = false;

  const box = buildMysteryBox();
  const pap = buildPackAPunch();
  const power = buildPowerSwitch();
  root.add(box.group, pap.group, power.group);

  const perks = new Map();
  for (const id of ['juggernog', 'speed_cola', 'quick_revive', 'double_tap']) {
    const p = buildPerkMachine(id);
    perks.set(id, p);
    root.add(p.group);
  }

  const wallBuys = new Map();
  const doors = new Map();
  const drops = new Map();

  let leverAngle = -0.75; // starts down (OFF)
  let lastTime = 0;

  if (scene?.add) scene.add(root);

  function sync(bo1State, time = 0) {
    if (!bo1State) {
      root.visible = false;
      return;
    }
    root.visible = true;
    const t = Number.isFinite(time) ? time : 0;
    const dt = Math.max(0, Math.min(0.25, t >= lastTime ? t - lastTime : 0.016));
    lastTime = t;

    const powerOn = !!bo1State.powerOn;

    // 1. Mystery Box
    const rawBox = bo1State.box ||
      (Array.isArray(bo1State.boxSpots) && Number.isInteger(bo1State.boxIndex)
        ? bo1State.boxSpots[bo1State.boxIndex]
        : null);
    const boxPos = safePos(rawBox);
    box.group.visible = !!boxPos;
    if (boxPos) {
      box.group.position.set(boxPos.x, boxPos.y, boxPos.z);
      box.group.rotation.y = boxPos.yaw;

      const boxState = bo1State.boxState || 'idle';
      const active = boxState === 'spinning' || boxState === 'ready' || boxState === 'open';
      const targetLid = active ? -0.95 : -0.02;
      box.lidPivot.rotation.x += (targetLid - box.lidPivot.rotation.x) * Math.min(1, dt * 8);

      const pulse = 0.5 + 0.5 * Math.sin(t * (active ? 6.5 : 2.2));
      _colorA.setHex(BO1_MACHINE_COLORS.box.cyan);
      _colorB.setHex(BO1_MACHINE_COLORS.box.gold);
      box.beamMat.color.lerpColors(_colorA, _colorB, pulse * (active ? 0.8 : 0.4));
      box.beamMat.opacity = active ? 0.24 + 0.14 * pulse : 0.12 + 0.08 * pulse;
      box.coreBeamMat.opacity = active ? 0.34 + 0.18 * pulse : 0.14 + 0.08 * pulse;
      box.innerGlowMat.opacity = active ? 0.65 + 0.25 * pulse : 0.2;

      box.silhouette.visible = active;
      if (active) {
        box.silhouette.position.y = 1.12 + Math.sin(t * 4.5) * 0.08 + (boxState === 'spinning' ? 0.14 : 0);
        box.silhouette.rotation.y = t * (boxState === 'spinning' ? 4.2 : 1.4);
        box.silMat.color.lerpColors(_colorA, _colorB, 0.5 + 0.5 * Math.sin(t * 9));
      }
    }

    // 2. Perk-a-Cola Machines
    const perkList = normalizeList(bo1State.perks);
    const seenPerks = new Set();
    for (const entry of perkList) {
      const id = entry.id || entry.perk;
      const machine = perks.get(id);
      const pos = safePos(entry);
      if (!machine || !pos) continue;
      seenPerks.add(id);
      machine.group.visible = true;
      machine.group.position.set(pos.x, pos.y, pos.z);
      machine.group.rotation.y = pos.yaw;

      const lit = powerOn || machine.alwaysOn;
      const shimmer = 0.88 + 0.12 * Math.sin(t * 3.1 + pos.x);
      machine.marqueeMat.emissiveIntensity = lit ? 1.35 * shimmer : 0.08;
      machine.stripMat.opacity = lit ? 0.72 * shimmer : 0.1;
      machine.haloMat.opacity = lit ? 0.22 + 0.06 * shimmer : 0.02;
    }
    for (const [id, machine] of perks) {
      if (!seenPerks.has(id)) machine.group.visible = false;
    }

    // 3. Pack-a-Punch Machine
    const papPos = safePos(bo1State.pap);
    pap.group.visible = !!papPos;
    if (papPos) {
      pap.group.position.set(papPos.x, papPos.y, papPos.z);
      pap.group.rotation.y = papPos.yaw;

      const mix = 0.5 + 0.5 * Math.sin(t * 2.6);
      _colorA.setHex(BO1_MACHINE_COLORS.pap.cyan);
      _colorB.setHex(BO1_MACHINE_COLORS.pap.violet);
      pap.ringMat.color.lerpColors(_colorA, _colorB, mix);
      pap.ringInnerMat.color.lerpColors(_colorB, _colorA, mix);
      pap.portalMat.color.lerpColors(_colorA, _colorB, 0.5 + 0.5 * Math.sin(t * 3.8));

      const speed = powerOn ? 1.8 : 0.45;
      pap.ring.rotation.z = t * speed;
      pap.ring.rotation.y = Math.sin(t * 1.1) * 0.22;
      pap.ringInner.rotation.z = -t * speed * 1.4;

      pap.ringMat.opacity = powerOn ? 0.88 : 0.28;
      pap.ringInnerMat.opacity = powerOn ? 0.68 : 0.18;
      pap.portalMat.opacity = powerOn ? 0.62 + 0.18 * Math.sin(t * 5) : 0.14;
    }

    // 4. Power Switch
    const powerPos = safePos(bo1State.power);
    power.group.visible = !!powerPos;
    if (powerPos) {
      power.group.position.set(powerPos.x, powerPos.y, powerPos.z);
      power.group.rotation.y = powerPos.yaw;

      const targetAngle = powerOn ? 0.72 : -0.78;
      leverAngle += (targetAngle - leverAngle) * Math.min(1, dt * 10);
      power.leverPivot.rotation.x = leverAngle;

      const beaconHex = powerOn ? BO1_MACHINE_COLORS.power.on : BO1_MACHINE_COLORS.power.off;
      power.beaconMat.color.setHex(beaconHex);
      power.beaconMat.emissive.setHex(beaconHex);
      const blink = powerOn ? 1.0 : 0.55 + 0.45 * Math.sin(t * 5.2);
      power.beaconMat.emissiveIntensity = 1.45 * blink;
      power.haloMat.color.setHex(beaconHex);
      power.haloMat.opacity = (powerOn ? 0.28 : 0.2) * blink;
    }

    // 5. Wall Buy Plaques
    const wbList = normalizeList(bo1State.wallBuys);
    const seenWb = new Set();
    for (let i = 0; i < wbList.length; i++) {
      const entry = wbList[i];
      const id = entry.id || entry.weapon || `wb-${i}`;
      const pos = safePos(entry);
      if (!pos) continue;
      seenWb.add(id);
      let plaque = wallBuys.get(id);
      if (!plaque) {
        plaque = buildWallBuyPlaque(id);
        wallBuys.set(id, plaque);
        root.add(plaque.group);
      }
      plaque.group.visible = true;
      plaque.group.position.set(pos.x, pos.y, pos.z);
      plaque.group.rotation.y = pos.yaw;
      plaque.chalkMat.opacity = 0.68 + 0.16 * Math.sin(t * 2.4 + i);
    }
    for (const [id, plaque] of wallBuys) {
      if (!seenWb.has(id)) plaque.group.visible = false;
    }

    // 6. Floating Power-Up Drops
    const dropList = Array.isArray(bo1State.drops) ? bo1State.drops : [];
    const seenDrops = new Set();
    for (let i = 0; i < dropList.length; i++) {
      const d = dropList[i];
      const pos = safePos(d);
      if (!pos) continue;
      const key = d.id != null ? String(d.id) : `${d.kind || d.type || 'drop'}-${i}`;
      const kind = d.kind || d.type || 'max_ammo';
      seenDrops.add(key);

      let entry = drops.get(key);
      if (!entry || entry.kind !== kind) {
        if (entry) {
          root.remove(entry.group);
          disposeObject(entry.group);
        }
        entry = buildDropMesh(kind);
        drops.set(key, entry);
        root.add(entry.group);
      }

      const life = Number.isFinite(d.life) ? d.life : 99;
      entry.group.visible = life > 3 || Math.sin(t * 14) > 0;
      entry.group.position.set(pos.x, pos.y + 0.95 + Math.sin(t * 3.4 + i) * 0.14, pos.z);
      entry.group.rotation.y = t * 1.9 + i;
      const s = 0.94 + 0.08 * Math.sin(t * 4.6 + i);
      entry.aura.scale.setScalar(s);
    }
    for (const [key, entry] of drops) {
      if (!seenDrops.has(key)) {
        root.remove(entry.group);
        disposeObject(entry.group);
        drops.delete(key);
      }
    }

    // 7. Buyable Doors / Debris Barriers
    const doorList = normalizeList(bo1State.doors);
    const seenDoors = new Set();
    for (let i = 0; i < doorList.length; i++) {
      const d = doorList[i];
      const pos = safePos(d);
      if (!pos) continue;
      const id = d.id != null ? String(d.id) : `door-${i}`;
      seenDoors.add(id);

      let entry = doors.get(id);
      if (!entry) {
        entry = buildDoorMesh(d);
        doors.set(id, entry);
        root.add(entry.group);
      }

      entry.group.position.set(pos.x, pos.y, pos.z);
      entry.group.rotation.y = pos.yaw;

      const isOpen = !!d.open;
      if (isOpen) {
        entry.openProgress = Math.min(1, entry.openProgress + dt * 1.45);
      } else {
        entry.openProgress = Math.max(0, entry.openProgress - dt * 2.5);
      }

      const p = entry.openProgress;
      const fade = Math.max(0, 1 - p);
      if (p >= 0.999) {
        entry.group.visible = false;
        continue;
      }

      entry.group.visible = true;
      entry.panel.position.y = -p * p * 2.55;

      const pulse = 0.5 + 0.5 * Math.sin(t * 3.1 + i * 1.3);
      for (const fm of entry.fadeMats) {
        fm.mat.opacity = fm.baseOpacity * fade;
      }
      entry.lockBarMat.emissiveIntensity = (0.95 + 0.65 * pulse) * fade;
      entry.lockAuraMat.opacity = (0.18 + 0.16 * pulse) * fade;
      entry.plaqueGlowMat.opacity = (0.68 + 0.24 * pulse) * fade;
    }
    for (const [id, entry] of doors) {
      if (!seenDoors.has(id)) {
        root.remove(entry.group);
        disposeObject(entry.group);
        doors.delete(id);
      }
    }
  }

  function reset() {
    root.visible = false;
    box.group.visible = false;
    pap.group.visible = false;
    power.group.visible = false;
    for (const p of perks.values()) p.group.visible = false;
    for (const wb of wallBuys.values()) wb.group.visible = false;
    for (const d of doors.values()) {
      root.remove(d.group);
      disposeObject(d.group);
    }
    doors.clear();
    for (const d of drops.values()) {
      root.remove(d.group);
      disposeObject(d.group);
    }
    drops.clear();
    leverAngle = -0.75;
    lastTime = 0;
  }

  function dispose() {
    reset();
    disposeObject(root);
    root.parent?.remove(root);
  }

  return { root, sync, reset, dispose };
}
