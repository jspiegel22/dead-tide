// Classic BO1 Zombies ruleset: points, perks, power-ups, wall-buys,
// Mystery Box pool, and chalk round formatting.
// Pure DOM-free ES module so both browser and server simulation share it.

import {BO1_IDS,BO1_WEAPONS,isBo1Weapon} from 'tide/bo1-arsenal.js';

export const BO1_POINTS={
  start:500,
  hit:10,
  kill:60,
  headshot:100,
  melee:130,
  repair:10,
  nuke:400,
  carpenter:200,
  boxCost:950,
  papCost:5000
};

export const BO1_PERKS={
  juggernog:{
    id:'juggernog',
    label:'Juggernog',
    cost:2500,
    color:'#d9382e',
    icon:'+',
    description:'Increases max health to 250',
    mods:{maxHp:250}
  },
  speed_cola:{
    id:'speed_cola',
    label:'Speed Cola',
    cost:3000,
    color:'#38c26b',
    icon:'»',
    description:'Reloads weapons twice as fast',
    mods:{reloadMult:0.5}
  },
  quick_revive:{
    id:'quick_revive',
    label:'Quick Revive',
    cost:1500,
    soloCost:500,
    color:'#45b7f5',
    icon:'♥',
    description:'Revives faster (auto-revives in solo)',
    mods:{reviveTimeMult:0.5,autoReviveSolo:true}
  },
  double_tap:{
    id:'double_tap',
    label:'Double Tap',
    cost:2000,
    color:'#f0a830',
    icon:'×2',
    description:'Fires 33% faster with stronger shots',
    mods:{fireRateMult:0.75,damageMult:1.33}
  }
};

export const BO1_POWERUPS={
  max_ammo:{
    id:'max_ammo',
    label:'Max Ammo',
    duration:0,
    color:'#f2d45c',
    icon:'▰',
    description:'Refills magazine and reserve ammo for all weapons'
  },
  insta_kill:{
    id:'insta_kill',
    label:'Insta-Kill',
    duration:30,
    color:'#ff4f4f',
    icon:'☠',
    description:'Any hit kills infected instantly for 30s'
  },
  double_points:{
    id:'double_points',
    label:'Double Points',
    duration:30,
    color:'#59a8ff',
    icon:'×2',
    description:'Doubles all points earned for 30s'
  },
  nuke:{
    id:'nuke',
    label:'Kaboom!',
    duration:0,
    color:'#ff9d3b',
    icon:'☢',
    description:'Eliminates all active infected and awards 400 points'
  },
  carpenter:{
    id:'carpenter',
    label:'Carpenter',
    duration:0,
    color:'#b5895a',
    icon:'🔨',
    description:'Repairs all barricades and awards 200 points'
  }
};

export const BO1_POWERUP_IDS=Object.keys(BO1_POWERUPS);

const WALL_BUY_ORDER=['spas','galil','commando','rpk'];
export const BO1_WALL_BUYS=WALL_BUY_ORDER.map(id=>{
  const meta=BO1_WEAPONS[id];
  return {
    id:meta.id,
    name:meta.name,
    category:meta.category,
    cost:meta.wallCost
  };
});

export const BO1_BOX_POOL=BO1_IDS.map(id=>{
  const meta=BO1_WEAPONS[id];
  return {
    id:meta.id,
    name:meta.name,
    category:meta.category,
    wonder:meta.wonder,
    weight:meta.boxWeight??(meta.wonder?5:20)
  };
});

export function createBo1ModeState(opts={}){
  return {
    enabled:opts.enabled!==false,
    round:opts.round??1,
    solo:Boolean(opts.solo),
    powerups:{
      insta_kill:0,
      double_points:0
    },
    lastPowerup:null,
    boxSpins:0,
    papUses:0
  };
}

export function isBo1OnlyWeapon(id){
  return isBo1Weapon(id);
}

export function awardPoints(state,p,reason){
  if(!p||typeof p!=='object')return 0;
  const base=typeof reason==='number'
    ?Math.max(0,Math.round(reason))
    :(Object.hasOwn(BO1_POINTS,reason)?BO1_POINTS[reason]:0);
  if(base<=0)return 0;
  const mult=state?.powerups?.double_points>0?2:1;
  const gain=base*mult;
  p.points=(p.points||0)+gain;
  return gain;
}

export function rollPowerup(rng=Math.random){
  const idx=Math.floor(rng()*BO1_POWERUP_IDS.length);
  const clamped=Math.max(0,Math.min(BO1_POWERUP_IDS.length-1,idx));
  return BO1_POWERUP_IDS[clamped];
}

export function rollBoxWeapon(rng=Math.random,excludeId=null){
  const candidates=excludeId
    ?BO1_BOX_POOL.filter(entry=>entry.id!==excludeId)
    :BO1_BOX_POOL;
  const pool=candidates.length?candidates:BO1_BOX_POOL;
  const total=pool.reduce((sum,entry)=>sum+entry.weight,0);
  let pick=rng()*total;
  for(const entry of pool){
    pick-=entry.weight;
    if(pick<=0)return entry.id;
  }
  return pool[pool.length-1].id;
}

export function activatePowerup(state,kind,players=[],foes=[],opts={}){
  const meta=Object.hasOwn(BO1_POWERUPS,kind)?BO1_POWERUPS[kind]:null;
  if(!meta)return {ok:false,kind,killed:0,repaired:0,pointsAwarded:0};
  if(state){
    state.lastPowerup=kind;
    if(!state.powerups)state.powerups={insta_kill:0,double_points:0};
  }
  let killed=0;
  let repaired=0;
  let pointsAwarded=0;
  switch(kind){
    case 'max_ammo':{
      const getStats=typeof opts.getStats==='function'?opts.getStats:null;
      for(const p of players){
        if(!p?.inventory)continue;
        for(const clip of Object.values(p.inventory)){
          if(!clip||typeof clip!=='object')continue;
          const spec=getStats?getStats(clip):null;
          const maxMag=spec?.mag??clip.maxMag??clip.mag;
          const maxStock=spec?.stock??clip.maxStock??clip.stock;
          if(typeof maxMag==='number')clip.mag=Math.max(clip.mag||0,maxMag);
          if(typeof maxStock==='number')clip.stock=Math.max(clip.stock||0,maxStock);
          if(clip.reloading)clip.reloading=0;
        }
      }
      break;
    }
    case 'insta_kill':
      if(state)state.powerups.insta_kill=meta.duration;
      break;
    case 'double_points':
      if(state)state.powerups.double_points=meta.duration;
      break;
    case 'nuke':
      for(const foe of foes){
        if(!foe||!(foe.hp>0))continue;
        foe.hp=0;
        killed++;
      }
      for(const p of players){
        if(!p||(p.hp!=null&&p.hp<=0))continue;
        pointsAwarded+=awardPoints(state,p,'nuke');
      }
      break;
    case 'carpenter':
      if(Array.isArray(opts.bars)){
        for(let i=0;i<opts.bars.length;i++){
          if(opts.bars[i]<100){
            opts.bars[i]=100;
            repaired++;
          }
        }
      }
      for(const p of players){
        if(!p||(p.hp!=null&&p.hp<=0))continue;
        pointsAwarded+=awardPoints(state,p,'carpenter');
      }
      break;
  }
  return {ok:true,kind,label:meta.label,duration:meta.duration,killed,repaired,pointsAwarded};
}

export function tickPowerups(state,dt){
  const expired=[];
  if(!state?.powerups||!(dt>0))return expired;
  for(const key of Object.keys(state.powerups)){
    const prev=state.powerups[key]||0;
    if(prev<=0)continue;
    const next=Math.max(0,prev-dt);
    state.powerups[key]=next;
    if(next===0)expired.push(key);
  }
  return expired;
}

export function perkEffects(player){
  const owned=new Set();
  const raw=player?.perks;
  if(Array.isArray(raw)||raw instanceof Set){
    for(const id of raw)if(Object.hasOwn(BO1_PERKS,id))owned.add(id);
  }else if(raw&&typeof raw==='object'){
    for(const [id,on] of Object.entries(raw)){
      if(on&&Object.hasOwn(BO1_PERKS,id))owned.add(id);
    }
  }
  return {
    perks:[...owned],
    maxHp:owned.has('juggernog')?BO1_PERKS.juggernog.mods.maxHp:100,
    reloadMult:owned.has('speed_cola')?BO1_PERKS.speed_cola.mods.reloadMult:1,
    fireRateMult:owned.has('double_tap')?BO1_PERKS.double_tap.mods.fireRateMult:1,
    damageMult:owned.has('double_tap')?BO1_PERKS.double_tap.mods.damageMult:1,
    reviveTimeMult:owned.has('quick_revive')?BO1_PERKS.quick_revive.mods.reviveTimeMult:1,
    autoReviveSolo:owned.has('quick_revive')
  };
}

const CHALK_TALLIES=['','I','II','III','IIII','IIII/'];

export function formatChalkRound(round){
  const n=Math.max(1,Math.floor(Number(round)||1));
  return n<=5?CHALK_TALLIES[n]:String(n);
}
