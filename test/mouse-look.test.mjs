import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindMouseLook,mouseSensitivity} from '../src/tide/mouse-look.js';

// Drive the same window listeners as the client. No button or keyboard
// event precedes motion. Test the input path before and after browser lock.
function session({activated=true,request}={}){
  const win=Object.assign(new EventTarget(),{
    navigator:{userActivation:{isActive:activated}},innerWidth:1000,innerHeight:800
  });
  const doc=Object.assign(new EventTarget(),{defaultView:win,pointerLockElement:null});
  const turns=[],requests=[];
  const canvas={ownerDocument:doc,focus(){},requestPointerLock(...args){
    requests.push(args);
    return request?.();
  }};
  function lock(on){
    doc.pointerLockElement=on?canvas:null;
    doc.dispatchEvent(new Event('pointerlockchange'));
  }
  doc.exitPointerLock=()=>lock(false);
  let playing=true;
  const look=bindMouseLook(canvas,()=>playing,(x,y)=>turns.push([x,y]));
  const emit=(type,fields={})=>win.dispatchEvent(Object.assign(new Event(type),{buttons:0,...fields}));
  const mouse=(clientX,clientY,movementX=0,movementY=0,buttons=0)=>
    emit('mousemove',{clientX,clientY,movementX,movementY,buttons});
  look.start();
  return {doc,canvas,turns,requests,lock,emit,mouse,look,play(v){playing=v}};
}

test('standard capture starts once and button-free motion turns through multiple revolutions',()=>{
  const {lock,requests,turns,mouse,look}=session();
  assert.deepEqual(requests,[[]]);
  lock(true);
  for(let i=0;i<64;i++)mouse(440,400,-100,i===1?17:0);
  look.advance(.1);
  assert.equal(turns.length,64);
  assert.ok(turns.reduce((sum,[dx])=>sum-dx*.0022,0)>4*Math.PI);
  assert.equal(turns[1][1],17);
  mouse(440,400,10,22,1);mouse(440,400,10,22,2);mouse(440,400,10,22);
  assert.deepEqual(turns.slice(-3),[[10,22],[10,22],[10,22]]);
  assert.equal(requests.length,1);
});

test('all relative movement survives fixed coordinates before lock, during lock and after losing it',()=>{
  const {lock,mouse,turns}=session();
  for(const state of [null,true,false]){
    if(state!==null)lock(state);
    for(let n=0;n<5;n++)mouse(530,260,125,-20);
  }
  assert.deepEqual(turns,Array.from({length:15},()=>[125,-20]));
});

test('co-op guests without a recent gesture get immediate motion and continuous turns at the edge',()=>{
  const {mouse,look,requests,turns}=session({activated:false});
  mouse(500,400,25,10);mouse(999,400);
  assert.deepEqual(turns,[[25,10],[499,0]]);
  for(let i=0;i<300;i++)look.advance(1/60);
  assert.ok(turns.reduce((sum,[dx])=>sum+dx*.0022,0)>4*Math.PI);
  mouse(995,400);
  look.advance(.1);
  assert.deepEqual(turns.at(-1),[-4,0]);
  assert.deepEqual(requests,[]);
});

test('capture failures and legacy requests never gate movement or prompt on firing',async()=>{
  for(const request of [
    ()=>Promise.reject(new DOMException('denied','NotAllowedError')),
    ()=>{throw new DOMException('sandboxed','SecurityError')},
    ()=>undefined
  ]){
    const {mouse,emit,turns,requests}=session({request});
    mouse(150,200);mouse(210,211);
    await Promise.resolve();
    emit('mousedown',{button:0,buttons:1});emit('mouseup',{button:0});
    emit('keydown',{code:'KeyW'});
    mouse(218,186);
    assert.deepEqual(turns,[[60,11],[8,-25]]);
    assert.deepEqual(requests,[[]]);
  }
});

test('an absent pointer lock API and absolute-only trackpads work before and after menus',()=>{
  const {canvas,mouse,look,turns,play}=session();
  look.release();delete canvas.requestPointerLock;look.start();
  mouse(400,300);mouse(425,291);mouse(450,280,-90,40,1);
  play(false);mouse(200,590);look.advance(.1);
  play(true);mouse(50,750);mouse(90,700);
  assert.deepEqual(turns,[[25,-9],[25,-11],[40,-50]]);
});

test('paired pointer and mouse events count once, and unpaired pointer motion is retained',()=>{
  const {emit,lock,turns,look}=session();
  lock(true);
  const pair={pointerType:'mouse',clientX:450,clientY:320,movementX:24,movementY:-15};
  emit('pointermove',pair);emit('mousemove',pair);
  emit('pointermove',pair);emit('mousemove',{...pair,movementX:0,movementY:0});
  emit('pointermove',pair);emit('pointermove',pair);
  look.advance(.016);look.advance(.016);
  assert.deepEqual(turns,Array.from({length:4},()=>[24,-15]));
  emit('pointermove',{...pair,pointerType:'touch'});
  emit('mousemove',{...pair,sourceCapabilities:{firesTouchEvents:true}});
  look.advance(.016);
  assert.equal(turns.length,4);
});

test('a late grant cannot trap the pointer in menus or leave stale turning on resume',()=>{
  const {play,look,mouse,doc,turns,lock,emit}=session();
  mouse(510,200);mouse(999,202);
  emit('pointermove',{clientX:998,clientY:270});
  play(false);look.release();lock(true);
  assert.equal(doc.pointerLockElement,null);
  mouse(700,600,55,-33);
  look.advance(.1);
  play(true);look.start();look.advance(.1);
  assert.deepEqual(turns,[[489,2]]);
  mouse(450,300,-5,10);
  assert.deepEqual(turns.at(-1),[-5,10]);
});

test('edge motion clears on blur, visibility changes and leaving the window',()=>{
  const {doc,mouse,emit,look,turns}=session();
  for(const reset of [()=>emit('blur'),()=>emit('mouseout',{relatedTarget:null}),
    ()=>doc.dispatchEvent(new Event('visibilitychange'))]){
    mouse(250,300);mouse(250,1);look.advance(.1);
    assert.ok(turns.at(-1)[1]<0);
    const n=turns.length;
    reset();look.advance(.1);mouse(500,500);
    assert.equal(turns.length,n);
  }
});

test('valid sensitivities survive upgrades and a bad stored value cannot freeze the camera',()=>{
  for(const value of ['0','',-1,null,'NaN','Infinity','10'])assert.equal(mouseSensitivity(value),1);
  for(const n of [.2,.45,1,2.5])assert.equal(mouseSensitivity(String(n)),n);
});
