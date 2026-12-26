// One controller for solo, the host and guests. Looking depends only on
// gameplay and motion. Pointer lock just gives the mouse unlimited travel.
export function mouseSensitivity(value){
  const n=Number(value);
  return Number.isFinite(n)&&n>=.2&&n<=2.5?n:1;
}

export function bindMouseLook(canvas,active,turn){
  const doc=canvas.ownerDocument,win=doc.defaultView;
  const captured=()=>doc.pointerLockElement===canvas;
  let wanted=false,previous=null,pending=null,edgeX=0,edgeY=0;

  function reset(){
    previous=pending=null;
    edgeX=edgeY=0;
  }

  // Called synchronously by Start / Resume, before any loading awaits.
  // Never ask for raw device access or wait for permission to start looking.
  function start(){
    reset();
    wanted=true;
    if(captured()||!canvas.requestPointerLock||win.navigator.userActivation?.isActive===false)return;
    canvas.focus({preventScroll:true});
    try{
      canvas.requestPointerLock()?.catch(()=>{ /* Ordinary mouse movement remains active. */ });
    }catch{ /* Sandboxed frames can throw synchronously. */ }
  }
  function release(){
    wanted=false;
    reset();
    if(captured())doc.exitPointerLock();
  }
  doc.addEventListener('pointerlockchange',()=>{
    reset();
    // A pending request can succeed after a menu has opened.
    if(!wanted&&captured())doc.exitPointerLock();
  });

  // Without lock the pointer eventually reaches a physical screen edge.
  // Continue a turn only after moving outwards. Reversing stops it instantly.
  function edge(pos,span,delta,last){
    const band=Math.min(48,span*.045);
    if(!band||pos<0||pos>span)return 0;
    const strength=pos<band?pos/band-1:pos>span-band?1-(span-pos)/band:0;
    return strength*(delta||last)>0?strength:0;
  }
  function apply(e,pointer){
    const locked=captured();
    const x=e.clientX,y=e.clientY;
    const px=x-previous?.clientX,py=y-previous?.clientY;
    const mx=e.movementX||pointer?.movementX||0,my=e.movementY||pointer?.movementY||0;
    // Some trackpads supply only positions. Other browsers keep positions
    // fixed and still send real motion even after a lock request failed.
    const dx=locked?mx||px||0:px||mx;
    const dy=locked?my||py||0:py||my;
    previous=e;
    if(!dx&&!dy)return;
    if(!locked){
      edgeX=edge(x,win.innerWidth,dx,edgeX);
      edgeY=edge(y,win.innerHeight,dy,edgeY);
    }
    turn(dx,dy);
  }
  function motion(e){
    if(!active()){reset();return}
    if((e.pointerType&&e.pointerType!=='mouse')||e.sourceCapabilities?.firesTouchEvents)return;
    // A mouse normally produces a pointermove followed by a mousemove.
    // Prefer the latter for pointer lock. Flush unpaired pointer samples
    // before the next sample or render, independent of timestamp precision.
    if(e.type==='pointermove'){
      if(pending)apply(pending);
      pending=e;
    }else{
      apply(e,pending);
      pending=null;
    }
  }
  const options={capture:true,passive:true};
  win.addEventListener('mousemove',motion,options);
  win.addEventListener('pointermove',motion,options);
  win.addEventListener('blur',reset);
  win.addEventListener('mouseout',e=>{if(!e.relatedTarget&&!captured())reset()},options);
  doc.addEventListener('visibilitychange',reset);
  function advance(dt){
    if(!active()){reset();return}
    if(pending){apply(pending);pending=null}
    if(!captured()&&(edgeX||edgeY))turn(edgeX*1350*dt,edgeY*900*dt);
  }
  return {start,release,reset,advance};
}
