// Run against the local Worker after npm run dev. Observe the camera passed
// into Three on each game render, without patching the input or game code.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');

async function check(browser,deny){
  const page=await browser.newPage({viewport:{width:960,height:600},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(180000);
  try{
    await page.addInitScript(blocked=>{
      for(const [name,value] of Object.entries({
        name:'LookTest',quality:0,resolution:.5,volume:0,'mouse-mode':'cursor'
      }))localStorage.setItem('tide-'+name,value);
      if(blocked)Element.prototype.requestPointerLock=()=>Promise.reject(new DOMException('blocked','NotAllowedError'));
    },deny);
    await page.goto('http://127.0.0.1:8787/');
    await page.evaluate(async()=>{
      const {Scene}=await import('three');
      const original=Scene.prototype.onBeforeRender;
      window.observed={buttons:0};
      window.addEventListener('mousemove',e=>{
        if(!document.getElementById('hud').hidden)observed.buttons|=e.buttons;
      },true);
      Scene.prototype.onBeforeRender=function(renderer,scene,camera,...args){
        if(camera.userData.curve!==undefined&&!document.getElementById('hud').hidden){
          observed.yaw=camera.rotation.y;
          observed.pitch=camera.rotation.x;
        }
        return original.call(this,renderer,scene,camera,...args);
      };
    });
    await page.click('[data-view=solo]');
    await page.click('[data-map=ashfield]');
    await page.click('#dt-deploy');
    await page.waitForFunction(()=>Number.isFinite(observed.yaw));
    const initial=await page.evaluate(()=>({...observed,locked:!!document.pointerLockElement}));
    assert.equal(initial.locked,!deny);
    // From deployment to the completed turn, send movement alone.
    await page.mouse.move(410,245);
    await page.mouse.move(568,363);
    await page.waitForFunction(v=>observed.yaw!==v.yaw&&observed.pitch!==v.pitch,initial);
    await page.mouse.move(deny?959:5200,363);
    await page.waitForFunction(yaw=>observed.yaw<yaw-Math.PI*2,initial.yaw);
    assert.equal(await page.evaluate(()=>observed.buttons),0);
    if(deny)await page.mouse.move(840,363);
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-do=resume]');
    const paused=await page.evaluate(()=>({...observed}));
    await page.mouse.move(240,190);
    assert.deepEqual(await page.evaluate(()=>({...observed})),paused);
    await page.click('[data-do=resume]');
    await page.waitForFunction(()=>!document.getElementById('hud').hidden);
    await page.mouse.move(610,380);
    await page.mouse.move(550,295);
    await page.waitForFunction(v=>observed.yaw!==v.yaw&&observed.pitch!==v.pitch,paused);
    assert.equal(await page.evaluate(()=>observed.buttons),0);
    assert.deepEqual(errors,[]);
    console.log('Passed full turn and resume with '+(deny?'blocked':'normal')+' pointer lock');
  }finally{await page.close()}
}

(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
  });
  try{
    for(const deny of [false,true])await check(browser,deny);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
