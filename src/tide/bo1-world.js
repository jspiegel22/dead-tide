// Classic BO1 Zombies world interactables across all 8 Dead Tide maps:
// Mystery Box (relocating), Power Switch, Pack-a-Punch, Perk-a-Cola machines,
// Wall Buy plaques, and floating Power-Up drops.
// Pure DOM-free ES module so both browser and Node/Worker simulation share it.

import {BO1_WEAPONS,papName} from 'tide/bo1-arsenal.js';
import {
  BO1_POINTS,
  BO1_PERKS,
  BO1_WALL_BUYS,
  BO1_POWERUPS,
  activatePowerup,
  rollBoxWeapon,
  tickPowerups
} from 'tide/bo1-mode.js';

const DEFAULT_BOX_SPIN_TIME=2.4;
const DEFAULT_BOX_CLAIM_TIME=10.0;
const BOX_RELOCATE_EVERY=5;
const DEFAULT_DROP_LIFE=24.0;
const DROP_PICKUP_DIST=1.75;
const MAX_PAP_LEVEL=5;

// Verified obstacle-free ground coordinates (y = 0) near each map's playable core.
export const BO1_MAP_LAYOUTS={
  fortress:{
    box:[{x:4,y:0,z:2.5},{x:0,y:0,z:-5.5},{x:-10,y:0,z:6.5}],
    power:{x:8,y:0,z:-1.5},
    pap:{x:3,y:0,z:-3.5},
    perks:{
      juggernog:{x:6,y:0,z:4.5},
      speed_cola:{x:-4,y:0,z:8.5},
      quick_revive:{x:-2,y:0,z:1.5},
      double_tap:{x:4,y:0,z:8.5}
    },
    wallBuys:{
      spas:{x:7,y:0,z:1.5},
      galil:{x:10,y:0,z:6.5},
      commando:{x:-8,y:0,z:9.5},
      rpk:{x:8,y:0,z:9.5}
    },
    doors:[
      {id:'courtyard_gate',label:'Courtyard Debris',cost:750,x:5.5,y:0,z:0.5,yaw:0,radius:1.6},
      {id:'armory_door',label:'Armory Door',cost:1000,x:-2.0,y:0,z:6.0,yaw:0.78,radius:1.6},
      {id:'battlement_debris',label:'Battlement Debris',cost:1250,x:6.5,y:0,z:7.0,yaw:0,radius:1.6}
    ]
  },
  evergreen:{
    box:[{x:4,y:0,z:22},{x:0,y:0,z:14},{x:-6,y:0,z:24}],
    power:{x:8,y:0,z:18},
    pap:{x:0,y:0,z:19},
    perks:{
      juggernog:{x:6,y:0,z:24},
      speed_cola:{x:-4,y:0,z:28},
      quick_revive:{x:-4,y:0,z:22},
      double_tap:{x:4,y:0,z:28}
    },
    wallBuys:{
      spas:{x:-3,y:0,z:16},
      galil:{x:3,y:0,z:16},
      commando:{x:7,y:0,z:21},
      rpk:{x:10,y:0,z:26}
    },
    doors:[
      {id:'trail_debris',label:'Trail Debris',cost:750,x:6.0,y:0,z:19.0,yaw:0.4,radius:1.6},
      {id:'lodge_door',label:'Lodge Door',cost:1000,x:-1.5,y:0,z:26.0,yaw:0,radius:1.6},
      {id:'shed_gate',label:'Generator Gate',cost:1250,x:8.0,y:0,z:23.5,yaw:1.57,radius:1.6}
    ]
  },
  eden:{
    box:[{x:4,y:0,z:28},{x:0,y:0,z:25},{x:-6,y:0,z:30}],
    power:{x:8,y:0,z:24},
    pap:{x:-8,y:0,z:24},
    perks:{
      juggernog:{x:6,y:0,z:30},
      speed_cola:{x:-4,y:0,z:34},
      quick_revive:{x:-4,y:0,z:28},
      double_tap:{x:4,y:0,z:34}
    },
    wallBuys:{
      spas:{x:-3,y:0,z:22},
      galil:{x:3,y:0,z:22},
      commando:{x:-7,y:0,z:27},
      rpk:{x:7,y:0,z:27}
    },
    doors:[
      {id:'east_gate',label:'East Atrium Debris',cost:750,x:6.0,y:0,z:25.5,yaw:0.5,radius:1.6},
      {id:'west_gate',label:'West Lab Door',cost:1000,x:-6.0,y:0,z:25.5,yaw:-0.5,radius:1.6},
      {id:'conservatory_door',label:'Garden Debris',cost:1250,x:0.0,y:0,z:32.5,yaw:0,radius:1.6}
    ]
  },
  ashfield:{
    box:[{x:-1,y:0,z:19},{x:-5,y:0,z:11},{x:-11,y:0,z:21}],
    power:{x:-13,y:0,z:15},
    pap:{x:-5,y:0,z:16},
    perks:{
      juggernog:{x:1,y:0,z:21},
      speed_cola:{x:-9,y:0,z:25},
      quick_revive:{x:-9,y:0,z:19},
      double_tap:{x:-1,y:0,z:25}
    },
    wallBuys:{
      spas:{x:-8,y:0,z:13},
      galil:{x:-2,y:0,z:13},
      commando:{x:-12,y:0,z:18},
      rpk:{x:2,y:0,z:18}
    },
    doors:[
      {id:'barn_debris',label:'Barn Debris',cost:750,x:-10.5,y:0,z:16.0,yaw:0.6,radius:1.6},
      {id:'mill_door',label:'Mill Door',cost:1000,x:-5.0,y:0,z:23.0,yaw:0,radius:1.6},
      {id:'orchard_gate',label:'Orchard Gate',cost:1250,x:1.5,y:0,z:23.0,yaw:0,radius:1.6}
    ]
  },
  vesper:{
    box:[{x:-9,y:0,z:19},{x:-13,y:0,z:11},{x:-19,y:0,z:21}],
    power:{x:-21,y:0,z:15},
    pap:{x:-13,y:0,z:16},
    perks:{
      juggernog:{x:-7,y:0,z:21},
      speed_cola:{x:-17,y:0,z:25},
      quick_revive:{x:-17,y:0,z:19},
      double_tap:{x:-5,y:0,z:15}
    },
    wallBuys:{
      spas:{x:-10,y:0,z:13},
      galil:{x:-20,y:0,z:18},
      commando:{x:-6,y:0,z:18},
      rpk:{x:-3,y:0,z:23}
    },
    doors:[
      {id:'substation_door',label:'Substation Door',cost:750,x:-18.5,y:0,z:16.0,yaw:0.6,radius:1.6},
      {id:'chapel_debris',label:'Chapel Debris',cost:1000,x:-13.0,y:0,z:23.0,yaw:0,radius:1.6},
      {id:'alley_gate',label:'Alley Barricade',cost:1250,x:-6.0,y:0,z:16.5,yaw:1.57,radius:1.6}
    ]
  },
  town:{
    box:[{x:-13.3,y:0,z:32.6},{x:-17.3,y:0,z:24.6},{x:-23.3,y:0,z:34.6}],
    power:{x:-27.3,y:0,z:36.6},
    pap:{x:-17.3,y:0,z:29.6},
    perks:{
      juggernog:{x:-9.3,y:0,z:28.6},
      speed_cola:{x:-22.3,y:0,z:37.6},
      quick_revive:{x:-21.3,y:0,z:32.6},
      double_tap:{x:-12.3,y:0,z:37.6}
    },
    wallBuys:{
      spas:{x:-14.3,y:0,z:26.6},
      galil:{x:-24.3,y:0,z:31.6},
      commando:{x:-10.3,y:0,z:31.6},
      rpk:{x:-29.3,y:0,z:30.6}
    },
    doors:[
      {id:'bank_door',label:'Bank Door',cost:750,x:-25.0,y:0,z:35.0,yaw:0.5,radius:1.6},
      {id:'diner_debris',label:'Diner Debris',cost:1000,x:-17.3,y:0,z:35.6,yaw:0,radius:1.6},
      {id:'garage_gate',label:'Garage Gate',cost:1250,x:-10.3,y:0,z:29.6,yaw:1.57,radius:1.6}
    ]
  },
  blackwater:{
    box:[{x:-32,y:0,z:25},{x:-32,y:0,z:16}],
    power:{x:-35,y:0,z:22},
    pap:{x:-30,y:0,z:27},
    perks:{
      juggernog:{x:-32,y:0,z:20},
      speed_cola:{x:-36,y:0,z:34},
      quick_revive:{x:-36,y:0,z:28},
      double_tap:{x:-22,y:0,z:32}
    },
    wallBuys:{
      spas:{x:-24,y:0,z:35},
      galil:{x:-20,y:0,z:38},
      commando:{x:-32,y:0,z:38},
      rpk:{x:-36,y:0,z:16}
    },
    doors:[
      {id:'shack_door',label:'Shack Door',cost:750,x:-33.5,y:0,z:23.5,yaw:0.78,radius:1.6},
      {id:'dock_debris',label:'Dock Debris',cost:1000,x:-34.5,y:0,z:31.0,yaw:0,radius:1.6},
      {id:'depot_gate',label:'Depot Gate',cost:1250,x:-25.5,y:0,z:30.5,yaw:1.57,radius:1.6}
    ]
  },
  pier:{
    box:[{x:19,y:0,z:22},{x:19,y:0,z:17},{x:13,y:0,z:27}],
    power:{x:27,y:0,z:21},
    pap:{x:21,y:0,z:24},
    perks:{
      juggernog:{x:23,y:0,z:31},
      speed_cola:{x:15,y:0,z:31},
      quick_revive:{x:15,y:0,z:25},
      double_tap:{x:9,y:0,z:29}
    },
    wallBuys:{
      spas:{x:16,y:0,z:19},
      galil:{x:26,y:0,z:24},
      commando:{x:11,y:0,z:32},
      rpk:{x:27,y:0,z:32}
    },
    doors:[
      {id:'boardwalk_debris',label:'Boardwalk Debris',cost:750,x:24.5,y:0,z:22.5,yaw:0.78,radius:1.6},
      {id:'arcade_door',label:'Arcade Door',cost:1000,x:19.0,y:0,z:29.5,yaw:0,radius:1.6},
      {id:'wharf_gate',label:'Wharf Gate',cost:1250,x:11.5,y:0,z:28.5,yaw:1.57,radius:1.6}
    ]
  }
};

function clonePos(p){
  return {x:p.x,y:p.y??0,z:p.z};
}

function dist3(a,b){
  const dx=a.x-b.x;
  const dy=(a.y??a.floor??0)-(b.y??b.floor??0);
  const dz=a.z-b.z;
  return Math.hypot(dx,dy*0.5,dz);
}

function wallBuyCostMap(){
  const map={};
  for(const w of BO1_WALL_BUYS)map[w.id]=w.cost;
  return map;
}

const WALL_BUY_COSTS=wallBuyCostMap();

export function createBo1World(mapId='pier'){
  const resolvedId=Object.hasOwn(BO1_MAP_LAYOUTS,mapId)?mapId:'pier';
  const layout=BO1_MAP_LAYOUTS[resolvedId];
  const perks=Object.entries(layout.perks).map(([id,pos])=>{
    const meta=BO1_PERKS[id];
    return {
      id,
      label:meta?.label??id,
      cost:meta?.cost??2000,
      soloCost:meta?.soloCost??meta?.cost??2000,
      color:meta?.color??'#ffffff',
      ...clonePos(pos)
    };
  });
  const wallBuys=Object.entries(layout.wallBuys).map(([id,pos])=>{
    const meta=BO1_WEAPONS[id];
    return {
      id,
      label:meta?.name??id,
      cost:WALL_BUY_COSTS[id]??meta?.wallCost??1500,
      ammoCost:Math.round((WALL_BUY_COSTS[id]??meta?.wallCost??1500)/2),
      ...clonePos(pos)
    };
  });
  const doors=(layout.doors||[]).map(d=>({
    id:d.id,
    label:d.label,
    cost:d.cost,
    x:d.x,
    y:d.y??0,
    z:d.z,
    yaw:d.yaw??0,
    radius:d.radius??1.6,
    open:false
  }));
  return {
    mapId:resolvedId,
    powerOn:false,
    boxIndex:0,
    boxState:'idle', // 'idle' | 'spinning' | 'ready' | 'moving'
    boxGun:null,
    boxTimer:0,
    boxSpins:0,
    boxSpots:layout.box.map(clonePos),
    power:clonePos(layout.power),
    pap:clonePos(layout.pap),
    perks,
    wallBuys,
    doors,
    drops:[],
    nextDropId:1
  };
}

function perkCostFor(perk,state){
  if(perk.id==='quick_revive'&&state?.solo)return perk.soloCost??500;
  return perk.cost;
}

function hasWeapon(player,id){
  if(!player)return false;
  if(Array.isArray(player.loadout)&&player.loadout.some(g=>g?.id===id))return true;
  if(player.inventory&&Object.hasOwn(player.inventory,id))return true;
  return false;
}

export function nearestInteractable(world,player,maxDist=2.6,state=null){
  if(!world||!player)return null;
  let best=null;
  let bestDist=maxDist;
  const consider=(entry,d)=>{
    if(d<=bestDist){
      bestDist=d;
      best=entry;
    }
  };

  // Mystery Box
  const boxSpot=world.boxSpots?.[world.boxIndex];
  if(boxSpot&&world.boxState!=='moving'){
    const d=dist3(player,boxSpot);
    if(world.boxState==='ready'&&world.boxGun){
      const label=BO1_WEAPONS[world.boxGun]?.name??world.boxGun;
      consider({type:'box',id:world.boxGun,label:`Take ${label}`,cost:0,x:boxSpot.x,y:boxSpot.y,z:boxSpot.z},d);
    }else if(world.boxState==='spinning'){
      consider({type:'box',id:'mystery_box',label:'Mystery Box (Spinning...)',cost:0,x:boxSpot.x,y:boxSpot.y,z:boxSpot.z},d);
    }else{
      consider({type:'box',id:'mystery_box',label:'Mystery Box',cost:BO1_POINTS.boxCost,x:boxSpot.x,y:boxSpot.y,z:boxSpot.z},d);
    }
  }

  // Power Switch
  if(world.power){
    const d=dist3(player,world.power);
    consider({
      type:'power',
      id:'power',
      label:world.powerOn?'Power On':'Turn On Power',
      cost:0,
      x:world.power.x,
      y:world.power.y,
      z:world.power.z
    },d);
  }

  // Pack-a-Punch
  if(world.pap){
    const d=dist3(player,world.pap);
    const clip=player.loadout?.find(g=>g?.id===player.gun)||player.inventory?.[player.gun];
    const nextLvl=(clip?.level||0)+1;
    const label=!world.powerOn
      ?'Pack-a-Punch (Power Off)'
      :nextLvl>MAX_PAP_LEVEL
        ?'Pack-a-Punch (Maxed)'
        :`Pack-a-Punch (${papName(player.gun,nextLvl)||player.gun})`;
    consider({
      type:'pap',
      id:'pap',
      label,
      cost:world.powerOn&&nextLvl<=MAX_PAP_LEVEL?BO1_POINTS.papCost:0,
      x:world.pap.x,
      y:world.pap.y,
      z:world.pap.z
    },d);
  }

  // Perk-a-Cola machines
  for(const perk of world.perks||[]){
    const d=dist3(player,perk);
    const owned=Array.isArray(player.perks)&&player.perks.includes(perk.id);
    const needsPower=perk.id!=='quick_revive'&&!world.powerOn;
    const cost=owned||needsPower?0:perkCostFor(perk,state);
    const label=owned
      ?`${perk.label} (Owned)`
      :needsPower
        ?`${perk.label} (Power Off)`
        :perk.label;
    consider({
      type:'perk',
      id:perk.id,
      label,
      cost,
      x:perk.x,
      y:perk.y,
      z:perk.z
    },d);
  }

  // Wall Buys
  for(const wb of world.wallBuys||[]){
    const d=dist3(player,wb);
    const owned=hasWeapon(player,wb.id);
    consider({
      type:'wallBuy',
      id:wb.id,
      label:owned?`${wb.label} Ammo`:wb.label,
      cost:owned?wb.ammoCost:wb.cost,
      x:wb.x,
      y:wb.y,
      z:wb.z
    },d);
  }

  // Closed Buyable Doors / Debris
  for(const door of world.doors||[]){
    if(door.open)continue;
    const d=dist3(player,door);
    consider({
      type:'door',
      id:door.id,
      label:door.label,
      cost:door.cost,
      x:door.x,
      y:door.y,
      z:door.z
    },d);
  }

  return best;
}

function makeClip(id,player,guns){
  const spec=guns?.[id];
  const mag=spec?.mag??30;
  const stock=spec?.stock??120;
  return {id,mag,stock,level:0,finish:player?.finish??'field'};
}

function refillClip(clip,guns){
  if(!clip)return;
  const spec=guns?.[clip.id];
  const level=clip.level||0;
  const magMult=level>0?1+Math.min(level,MAX_PAP_LEVEL)*0.25:1;
  const stockMult=level>0?1+Math.min(level,MAX_PAP_LEVEL)*0.35:1;
  if(spec?.mag!=null)clip.mag=Math.round(spec.mag*magMult);
  if(spec?.stock!=null)clip.stock=Math.round(spec.stock*stockMult);
}

function giveWeapon(player,id,guns){
  if(!player||!id)return null;
  player.inventory??={};
  let clip=player.inventory[id];
  if(!clip){
    clip=makeClip(id,player,guns);
    player.inventory[id]=clip;
  }else{
    refillClip(clip,guns);
  }
  if(!Array.isArray(player.loadout))player.loadout=[clip];
  else if(!player.loadout.some(g=>g?.id===id)){
    const slot=Math.max(0,Math.min(1,(player.primarySlot||1)-1));
    if(player.loadout.length<2)player.loadout.push(clip);
    else player.loadout[slot]=clip;
  }
  player.gun=id;
  player.reload=0;
  player.swap=0.175;
  return clip;
}

export function interactBo1World(world,player,state,guns={},rng=Math.random,maxDist=2.6){
  const target=nearestInteractable(world,player,maxDist,state);
  if(!target)return {ok:false,reason:'none'};
  const pts=player.points||0;

  switch(target.type){
    case 'power':{
      if(world.powerOn)return {ok:false,type:'power',id:'power',reason:'already_on',notice:'Power is already on'};
      world.powerOn=true;
      return {ok:true,type:'power',id:'power',powerOn:true,notice:'Power restored!'};
    }

    case 'perk':{
      const perk=world.perks.find(p=>p.id===target.id);
      if(!perk)return {ok:false,type:'perk',id:target.id,reason:'missing'};
      player.perks??=[];
      if(player.perks.includes(perk.id)){
        return {ok:false,type:'perk',id:perk.id,reason:'owned',notice:`Already have ${perk.label}`};
      }
      if(perk.id!=='quick_revive'&&!world.powerOn){
        return {ok:false,type:'perk',id:perk.id,reason:'power_off',notice:'Turn on Power first'};
      }
      const cost=perkCostFor(perk,state);
      if(pts<cost){
        return {ok:false,type:'perk',id:perk.id,reason:'points',cost,notice:`Need $${cost-pts} more for ${perk.label}`};
      }
      player.points=pts-cost;
      player.perks.push(perk.id);
      if(perk.id==='juggernog'){
        player.hp=Math.max(player.hp||0,BO1_PERKS.juggernog.mods.maxHp);
      }
      return {ok:true,type:'perk',id:perk.id,label:perk.label,cost,notice:`${perk.label} acquired!`};
    }

    case 'wallBuy':{
      const wb=world.wallBuys.find(w=>w.id===target.id);
      if(!wb)return {ok:false,type:'wallBuy',id:target.id,reason:'missing'};
      const owned=hasWeapon(player,wb.id);
      const cost=owned?wb.ammoCost:wb.cost;
      if(pts<cost){
        return {ok:false,type:'wallBuy',id:wb.id,reason:'points',cost,notice:`Need $${cost-pts} more for ${wb.label}`};
      }
      player.points=pts-cost;
      if(owned){
        const clip=player.inventory?.[wb.id]||player.loadout?.find(g=>g?.id===wb.id);
        refillClip(clip,guns);
        player.reload=0;
        return {ok:true,type:'wallBuy',id:wb.id,label:wb.label,ammoOnly:true,cost,notice:`${wb.label} ammo refilled`};
      }
      giveWeapon(player,wb.id,guns);
      return {ok:true,type:'wallBuy',id:wb.id,label:wb.label,ammoOnly:false,cost,notice:`Bought ${wb.label}`};
    }

    case 'box':{
      if(world.boxState==='spinning'){
        return {ok:false,type:'box',id:'mystery_box',reason:'busy',notice:'Mystery Box is spinning...'};
      }
      if(world.boxState==='ready'&&world.boxGun){
        const gunId=world.boxGun;
        const name=BO1_WEAPONS[gunId]?.name??guns?.[gunId]?.name??gunId;
        giveWeapon(player,gunId,guns);
        world.boxGun=null;
        world.boxTimer=0;
        if(world.boxSpots.length>1&&world.boxSpins>0&&world.boxSpins%BOX_RELOCATE_EVERY===0){
          world.boxIndex=(world.boxIndex+1)%world.boxSpots.length;
          world.boxState='idle';
          return {ok:true,type:'box',action:'claim',id:gunId,label:name,relocated:true,notice:`Got ${name} — Box moved!`};
        }
        world.boxState='idle';
        return {ok:true,type:'box',action:'claim',id:gunId,label:name,relocated:false,notice:`Got ${name}!`};
      }
      const cost=BO1_POINTS.boxCost;
      if(pts<cost){
        return {ok:false,type:'box',id:'mystery_box',reason:'points',cost,notice:`Need $${cost-pts} more for Mystery Box`};
      }
      player.points=pts-cost;
      const picked=rollBoxWeapon(rng,player.gun);
      world.boxGun=picked;
      world.boxState='spinning';
      world.boxTimer=DEFAULT_BOX_SPIN_TIME;
      world.boxSpins=(world.boxSpins||0)+1;
      if(state)state.boxSpins=(state.boxSpins||0)+1;
      return {ok:true,type:'box',action:'spin',id:picked,cost,notice:'Mystery Box spinning...'};
    }

    case 'pap':{
      if(!world.powerOn){
        return {ok:false,type:'pap',id:'pap',reason:'power_off',notice:'Turn on Power first'};
      }
      const clip=player.loadout?.find(g=>g?.id===player.gun)||player.inventory?.[player.gun];
      if(!clip)return {ok:false,type:'pap',id:'pap',reason:'no_weapon',notice:'No weapon equipped'};
      const curLevel=clip.level||0;
      if(curLevel>=MAX_PAP_LEVEL){
        return {ok:false,type:'pap',id:'pap',reason:'maxed',notice:'Weapon already maxed'};
      }
      const cost=BO1_POINTS.papCost;
      if(pts<cost){
        return {ok:false,type:'pap',id:'pap',reason:'points',cost,notice:`Need $${cost-pts} more to Pack-a-Punch`};
      }
      player.points=pts-cost;
      clip.level=curLevel+1;
      refillClip(clip,guns);
      player.reload=0;
      if(state)state.papUses=(state.papUses||0)+1;
      const upgraded=papName(clip.id,clip.level)||guns?.[clip.id]?.name||clip.id;
      return {ok:true,type:'pap',id:clip.id,level:clip.level,label:upgraded,cost,notice:`Pack-a-Punched: ${upgraded} (Lv.${clip.level})`};
    }

    case 'door':{
      const door=(world.doors||[]).find(d=>d.id===target.id);
      if(!door)return {ok:false,type:'door',id:target.id,reason:'missing'};
      if(door.open)return {ok:false,type:'door',id:door.id,reason:'already_open',notice:`${door.label} already cleared`};
      const cost=door.cost;
      if(pts<cost){
        return {ok:false,type:'door',id:door.id,reason:'points',cost,notice:`Need $${cost-pts} more for ${door.label}`};
      }
      player.points=pts-cost;
      door.open=true;
      return {ok:true,type:'door',id:door.id,label:door.label,cost,notice:`Cleared ${door.label}!`};
    }
  }
  return {ok:false,reason:'unknown'};
}

export function spawnBo1Drop(world,kind,x,y,z){
  if(!world||!Object.hasOwn(BO1_POWERUPS,kind))return null;
  const meta=BO1_POWERUPS[kind];
  const drop={
    id:world.nextDropId++,
    kind,
    label:meta.label,
    color:meta.color,
    icon:meta.icon,
    x:Math.round(x*100)/100,
    y:Math.round((y||0)*100)/100,
    z:Math.round(z*100)/100,
    life:DEFAULT_DROP_LIFE
  };
  world.drops.push(drop);
  return drop;
}

export function tickBo1World(world,dt,players=[],state=null,foes=[],opts={}){
  const events=[];
  if(!world||!(dt>0))return events;

  // Mystery Box timer
  if(world.boxState==='spinning'){
    world.boxTimer=Math.max(0,(world.boxTimer||0)-dt);
    if(world.boxTimer<=0){
      world.boxState='ready';
      world.boxTimer=DEFAULT_BOX_CLAIM_TIME;
      events.push({kind:'box_ready',gun:world.boxGun});
    }
  }else if(world.boxState==='ready'){
    world.boxTimer=Math.max(0,(world.boxTimer||0)-dt);
    if(world.boxTimer<=0){
      world.boxGun=null;
      world.boxState='idle';
      if(world.boxSpots.length>1&&world.boxSpins>0&&world.boxSpins%BOX_RELOCATE_EVERY===0){
        world.boxIndex=(world.boxIndex+1)%world.boxSpots.length;
        events.push({kind:'box_moved',boxIndex:world.boxIndex});
      }
    }
  }

  // Active power-up timers
  if(state){
    const expired=tickPowerups(state,dt);
    for(const key of expired)events.push({kind:'powerup_expired',powerup:key});
  }

  // Drops lifetime & pickup collision
  const alivePlayers=players.filter(p=>p&&(p.hp==null||p.hp>0));
  const remaining=[];
  for(const drop of world.drops||[]){
    drop.life-=dt;
    if(drop.life<=0)continue;
    let pickedBy=null;
    for(const p of alivePlayers){
      if(dist3(p,drop)<=DROP_PICKUP_DIST){
        pickedBy=p;
        break;
      }
    }
    if(pickedBy){
      const res=activatePowerup(state,drop.kind,players,foes,opts);
      events.push({...res,kind:'powerup_pickup',powerup:drop.kind,by:pickedBy.id});
    }else{
      remaining.push(drop);
    }
  }
  world.drops=remaining;
  return events;
}

export function bo1Snapshot(world,state,player=null){
  if(!world||!state?.enabled)return null;
  const spot=world.boxSpots?.[world.boxIndex]||null;
  const prompt=player?nearestInteractable(world,player,2.6,state):null;
  return {
    enabled:true,
    mapId:world.mapId,
    powerOn:Boolean(world.powerOn),
    boxIndex:world.boxIndex,
    boxState:world.boxState,
    boxGun:world.boxGun,
    box:{
      index:world.boxIndex,
      state:world.boxState,
      gun:world.boxGun,
      timer:Math.round((world.boxTimer||0)*100)/100,
      spins:world.boxSpins||0,
      x:spot?.x??0,
      y:spot?.y??0,
      z:spot?.z??0
    },
    power:world.power,
    pap:world.pap,
    perks:world.perks,
    wallBuys:world.wallBuys,
    doors:(world.doors||[]).map(d=>({
      id:d.id,
      label:d.label,
      cost:d.cost,
      x:d.x,
      y:d.y,
      z:d.z,
      yaw:d.yaw??0,
      radius:d.radius??1.6,
      open:Boolean(d.open)
    })),
    drops:(world.drops||[]).map(d=>({
      id:d.id,
      kind:d.kind,
      label:d.label,
      color:d.color,
      x:d.x,
      y:d.y,
      z:d.z,
      life:Math.round(d.life*10)/10
    })),
    powerups:{
      insta_kill:Math.round((state.powerups?.insta_kill||0)*10)/10,
      double_points:Math.round((state.powerups?.double_points||0)*10)/10
    },
    playerPerks:Array.isArray(player?.perks)?player.perks.slice():[],
    prompt
  };
}

export function pushOutOfDoors(world,p,pad=0.55){
  if(!world||!p||!Array.isArray(world.doors))return false;
  let pushed=false;
  for(const door of world.doors){
    if(door.open)continue;
    const minDist=(door.radius??1.6)+pad;
    const dx=p.x-door.x;
    const dz=p.z-door.z;
    const d=Math.hypot(dx,dz);
    if(d<minDist){
      if(d>1e-4){
        const nx=dx/d;
        const nz=dz/d;
        p.x=door.x+nx*minDist;
        p.z=door.z+nz*minDist;
      }else{
        p.x=door.x+minDist;
      }
      pushed=true;
    }
  }
  return pushed;
}
