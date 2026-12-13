// NODE_CHROME_MODULE and NODE_PLAYWRIGHT_MODULE can point at existing installations.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
const {chromium} = await import(process.env.NODE_PLAYWRIGHT_MODULE || 'playwright-core');
const {default:runtime} = await import(process.env.NODE_CHROME_MODULE || '@sparticuz/chromium');
const root = path.resolve(process.argv[2] || 'dist'), out = path.resolve(process.argv[3] || '../validation/browser.json');
const browser=await chromium.launch({executablePath:await runtime.executablePath(), args:runtime.args, headless:true});
const pg=await browser.newPage({viewport:{width:1170,height:730},deviceScaleFactor:1});
const report={method:'Production distribution delivered over a local Playwright HTTP route to headless Chromium. Each sample advances the active perspective camera 0.004 radians and renders the actual scene with the normal Three.js renderer. One finished warm-up, then GPU-complete frames with gl.finish and one-pixel readback, shadow cache warm. Software rasterizer, not Apple hardware.',browser:browser.version(),cpu:os.cpus()[0]?.model,viewport:'1170 × 730, DPR 1',pageErrors:[],errors:[],profiles:[],checks:{}};
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp','.gz':'application/octet-stream'};
pg.on('pageerror',e=>report.pageErrors.push(e.message));
pg.on('console',m=>{ if(m.type()==='error')report.errors.push(m.text().slice(0,240)); });
await pg.route('http://gate.test/**',async route=>{
  const rel=decodeURIComponent(new URL(route.request().url()).pathname).slice(1)||'index.html', file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)) return route.abort();
  try { await fs.access(file); await route.fulfill({status:200,path:file,contentType:mime[path.extname(file)]||'application/octet-stream'}); }
  catch { await route.fulfill({status:404,body:rel}); }
});
const store=async()=>{await fs.mkdir(path.dirname(out),{recursive:true});await fs.writeFile(out,JSON.stringify(report,null,2));};
const waitState=async(name)=>{
  await pg.waitForFunction(t=>{const c=document.querySelector('canvas');return c?.dataset.tier===t && c.dataset.drawnTier===t || document.querySelector('[role=alert]') || document.querySelector('[role=status]');},name,{timeout:150000});
  const err=await pg.locator('[role=alert]').allTextContents();if(err.length)throw new Error(err.join(' '));
};
const button=(s)=>pg.getByRole('button',{name:s,exact:true}).first();
try{
  let start=Date.now();
  await pg.goto('http://gate.test/?benchmark&frames='+String(process.env.NDM_FRAME_COUNT || 7));
  await button('English').click({timeout:90000});
  for(const [tier,label] of [['std','Balanced'],['light','Performance'],['high','Ultra']]){
    if(tier!=='std') {start=Date.now(); await button(label).click({timeout:100000});}
    await waitState(tier);
    const data=await pg.locator('canvas').evaluate(c=>{
      const gl=c.getContext('webgl2'), ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {...c.dataset,canvas:[c.width,c.height],renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),multiDraw:!!gl.getExtension('WEBGL_multi_draw')};
    });
    const count=Math.max(3,Math.min(12,Number(process.env.NDM_FRAME_COUNT)||7));
    const samples=[];
    console.log('ready',tier,data.canvas,data.drawnTier);
    for(let n=0;n<=count;n++){
      const result=await pg.evaluate(()=>{const detail={};window.dispatchEvent(new CustomEvent('ndm:sample-frame',{detail}));return detail;});
      if(!Number.isFinite(result.ms))throw new Error('No three.js frame returned for '+tier);
      if(n) samples.push(result);
      console.log('frame',tier,n,Math.round(result.ms));
    }
    const frames=samples.map(p=>p.ms).sort((a,b)=>a-b);data.samples=samples;
    data.drawCalls=String(samples.at(-1).calls);data.triangles=String(samples.at(-1).triangles);
    report.profiles.push({tier,wallMsThroughSample:Date.now()-start,medianMs:Math.round(frames[Math.floor(frames.length/2)]),p90Ms:Math.round(frames.at(-1)),medianFps:Number((1000/frames[Math.floor(frames.length/2)]).toFixed(2)),...data});
    console.log(tier,JSON.stringify(report.profiles.at(-1)));await store();
  }
  if(process.env.NDM_PROFILES_ONLY==='1'){await store();await browser.close();process.exit(report.pageErrors.length?1:0);}
  if(process.env.NDM_SCREENSHOT) await pg.screenshot({path:process.env.NDM_SCREENSHOT,timeout:150000});
  await button('Exploded view').click(); const range=pg.locator('footer .timeline input[type=range]'); await range.fill('0.38'); report.checks.explode=await range.inputValue();
  const xray=pg.getByLabel('X-ray',{exact:true}); await xray.check(); report.checks.xray=await xray.isChecked(); await xray.uncheck();
  for(const name of ['X section (front axis)','Y section (height)','Z section (depth axis)']){
    const cut=pg.getByLabel(name,{exact:true}); await cut.check(); report.checks[name]=await cut.isChecked(); await cut.uncheck();
  }
  await button('Assembly').click();
  await pg.locator('input.search').fill('L15-2に');
  const wedge=pg.locator('.hits li').filter({hasText:'楔'}).first();await wedge.click();
  await button('Isolate joint').click();
  report.checks.joint=await pg.locator('.info h2').innerText();
  await pg.locator('footer .timeline input[type=range]').fill('9.5');
  report.checks.localPath=await pg.locator('footer .step').innerText();
  await pg.locator('.info .actions button').filter({hasText:'Show all'}).first().click();
  await pg.locator('input.search').fill('');
  await button('Drawings').click(); report.checks.orthographic=await pg.locator('footer .timeline .seg button').allTextContents();
  await pg.locator('footer .timeline .seg button').nth(1).click();
  await button('Assembly').click();
  const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:115000}), (async()=>{await pg.locator('.menu>button').click();await pg.locator('.dropdown button').filter({hasText:'GLB'}).first().click();})()]);
  const bytes=await fs.readFile(await dl.path());
  report.checks.download={name:dl.suggestedFilename(),magic:bytes.toString('ascii',0,4),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
}catch(err){report.failure=String(err);console.error(report.failure);}
finally{await store();await browser.close();}
if(report.failure || report.pageErrors.length)process.exitCode=1;
