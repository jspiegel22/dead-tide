// BO1 Zombies-inspired weapon catalog, Pack-a-Punch metadata and glow palettes.
// Pure module with no DOM or Three.js dependencies so both browser and host share it.

export const BO1_WEAPONS={
  raygun:{
    id:'raygun',
    name:'Ray Gun',
    bo1Ref:'ray_gun_zm',
    category:'wonder',
    wonder:true,
    wallCost:null,
    boxWeight:6,
    papName:"Porter's X2 Ray Gun",
    papMult:2,
    emissive:0x49ff7b,
    papEmissive:0xff3b52,
    muzzleColor:0x52ff88,
    effect:'splash',
    effectRadius:3.6,
    description:'Plasma splash wonder pistol'
  },
  thundergun:{
    id:'thundergun',
    name:'Thundergun',
    bo1Ref:'thundergun_zm',
    category:'wonder',
    wonder:true,
    wallCost:null,
    boxWeight:4,
    papName:'Zeus Cannon',
    papMult:1.75,
    emissive:0x5fd8ff,
    papEmissive:0xffb84d,
    muzzleColor:0x9fe7ff,
    effect:'knockback',
    effectRange:14,
    coneHalfAngle:0.52,
    knockbackForce:14,
    description:'Compressed air cannon with cone knockback'
  },
  wunderwaffe:{
    id:'wunderwaffe',
    name:'Wunderwaffe DG-2',
    bo1Ref:'tesla_gun_zm',
    category:'wonder',
    wonder:true,
    wallCost:null,
    boxWeight:4,
    papName:'Wunderwaffe DG-3 JZ',
    papMult:1.6,
    emissive:0x60f7ff,
    papEmissive:0xc97bff,
    muzzleColor:0x78f6ff,
    effect:'chain',
    effectRadius:6.2,
    chainCount:6,
    description:'Arcs lethal chain lightning across nearby infected'
  },
  freezegun:{
    id:'freezegun',
    name:"Winter's Howl",
    bo1Ref:'freezegun_zm',
    category:'wonder',
    wonder:true,
    wallCost:null,
    boxWeight:6,
    papName:"Winter's Fury",
    papMult:1.8,
    emissive:0x73e4ff,
    papEmissive:0xd4f6ff,
    muzzleColor:0x8beeff,
    effect:'chill',
    effectRange:12,
    effectRadius:4.2,
    coneHalfAngle:0.46,
    chillDuration:4.5,
    description:'Cryo projector that freezes infected in a cone'
  },
  galil:{
    id:'galil',
    name:'Galil',
    bo1Ref:'galil_zm',
    category:'assault',
    wonder:false,
    wallCost:2000,
    boxWeight:22,
    papName:'Lamentation',
    papMult:1.6,
    emissive:0xc9b48a,
    papEmissive:0xff9a4d,
    muzzleColor:0xffcf82,
    effect:null,
    description:'Balanced 35-round assault rifle'
  },
  commando:{
    id:'commando',
    name:'Commando',
    bo1Ref:'commando_zm',
    category:'assault',
    wonder:false,
    wallCost:2200,
    boxWeight:22,
    papName:'Predator',
    papMult:1.65,
    emissive:0xc9b48a,
    papEmissive:0x72f0ff,
    muzzleColor:0xffcf82,
    effect:null,
    description:'Fast tactical carbine with tight handling'
  },
  rpk:{
    id:'rpk',
    name:'RPK',
    bo1Ref:'rpk_zm',
    category:'lmg',
    wonder:false,
    wallCost:2500,
    boxWeight:18,
    papName:'R115 Resonator',
    papMult:1.7,
    emissive:0xc9b48a,
    papEmissive:0xff6652,
    muzzleColor:0xffbc68,
    effect:null,
    description:'High-capacity wooden-furniture LMG'
  },
  spas:{
    id:'spas',
    name:'SPAS-12',
    bo1Ref:'spas_zm',
    category:'shotgun',
    wonder:false,
    wallCost:1500,
    boxWeight:18,
    papName:'SPAZ-24',
    papMult:1.8,
    emissive:0xc9b48a,
    papEmissive:0xff8f42,
    muzzleColor:0xffb866,
    effect:null,
    description:'Heavy combat shotgun with folding stock'
  }
};

export const BO1_IDS=Object.keys(BO1_WEAPONS);
export const WONDER_IDS=BO1_IDS.filter(id=>BO1_WEAPONS[id].wonder);

export function isBo1Weapon(id){
  return Object.hasOwn(BO1_WEAPONS,id);
}

export function isWonderWeapon(id){
  return Boolean(BO1_WEAPONS[id]?.wonder);
}

export function bo1WeaponMeta(id){
  return Object.hasOwn(BO1_WEAPONS,id)?BO1_WEAPONS[id]:null;
}

export function papName(id,level=0){
  const meta=bo1WeaponMeta(id);
  if(!meta)return null;
  return level>0?meta.papName:meta.name;
}

export function papEmissive(id,level=0){
  const meta=bo1WeaponMeta(id);
  if(!meta)return null;
  return level>0?meta.papEmissive:meta.emissive;
}
