// NODE_CHROME_MODULE and NODE_PLAYWRIGHT_MODULE can point at existing installations.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
const {chromium} = await import(process.env.NODE_PLAYWRIGHT_MODULE || 'playwright-core');
const {default:runtime} = await import(process.env.NODE_CHROME_MODULE || '@sparticuz/chromium');
const root = path.resolve(process.argv[2] || 'dist'), out = path.resolve(process.argv[3] || '../validation/browser.json');
const browser=await chromium.launch({executablePath:await runtime.executablePath(), args:runtime.args, headless:true});
const pg=await browser.newPage({viewport:{width:1180,height:760},deviceScaleFactor:1});
const report={method:'Production distribution loaded over a Playwright HTTP route in headless Chromium. Seven completed orbit steps per preset after three warm-ups, same initial scene. WebGL finish and a one-pixel readback fence are called before sampling each interval. Only the benchmark query keeps the orbit render loop continuous. This is a software rasterizer test, not Apple hardware.',browser:browser.version(),cpu:os.cpus()[0]?.model,viewport:'1170 × 730, DPR 1',pageErrors:[],errors:[],profiles:[],checks:{}};
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp','.gz':'application/octet-stream'};
pg.on('pageerror',e=>report.pageErrors.push(e.message));
pg.on('console',m=>{ if(m.type()==='error')report.errors.push(m.text().slice(0,240)); });
await pg.route('http://gate.test/**',async route=>{
  const rel=decodeURIComponent(new URL(route.request().url()).pathname).slice(1)||'index.html', file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)) return route.abort();
  try { await fs.access(file); await route.fulfill({status:200,path:file,contentType:mime[path.extname(file)]||'application/octet-stream'}); }
  catch { await route.fulfill({status:404,body:rel}); }
});
report.method='Production bytes served via an isolated HTTP route. Real WebGL2 renderer, ordinary on-screen controls and input, no synthetic WebGL calls. Compact viewport used for inspection.';
report.viewport='1180 × 760; render area limited to 620 × 420 for the functional checks, DPR 1.';
const button=s=>pg.getByRole('button',{name:s,exact:true}).first();
const waitData=(key,value)=>pg.waitForFunction(([k,v])=>document.querySelector('canvas')?.dataset[k]===v,[key,value],{timeout:150000});
const write=async()=>{await fs.mkdir(path.dirname(out),{recursive:true}); await fs.writeFile(out,JSON.stringify(report,null,2));};
const check=async(k,v)=>{report.checks[k]=v;console.log(k,JSON.stringify(v));await write();};
pg.setDefaultTimeout(90000);
try{
  await pg.goto('http://gate.test/?audit&quality=performance');
  await pg.addStyleTag({content:'.main .stage{max-width:620px;max-height:420px}.main .info{min-width:0}'});
  await button('English').click();await waitData('drawnTier','light');
  await check('firstDraw',await pg.locator('canvas').evaluate(c=>({w:c.width,h:c.height,members:c.dataset.members,tiles:c.dataset.tiles,drawnTier:c.dataset.drawnTier})));
  await button('Exploded view').click();
  const range=pg.locator('footer .timeline input[type=range]');await range.fill('0.38');await waitData('mode','explode');await check('explosionSlider',await range.inputValue());
  const xray=pg.getByLabel('X-ray',{exact:true});await xray.check();await waitData('xray','true');await check('transparentMaterial',true);await xray.uncheck();
  for(const axis of ['X section (front axis)','Y section (height)','Z section (depth axis)']){
    const input=pg.getByLabel(axis,{exact:true});await input.check();await waitData('sectionPlanes','1');await input.uncheck();await waitData('sectionPlanes','0');await check(axis,true);
  }
  await button('Assembly').click();
  await pg.locator('input.search').fill('L15-2に');
  await pg.locator('.hits li').filter({hasText:'楔'}).first().click();
  await button('Isolate joint').click();await waitData('sampleJoint','joint:L15-2に');
  await check('localJoint',await pg.locator('canvas').evaluate(c=>({key:c.dataset.sampleJoint,visible:Number(c.dataset.visibleMembers),visibleTileGroups:c.dataset.visibleTileGroups})));
  await pg.locator('footer .timeline input[type=range]').fill('9.5');
  await check('localSequence',await pg.locator('footer .step').innerText());
  await pg.locator('.info .actions button').filter({hasText:/Show all/i}).first().click();
  await pg.locator('input.search').fill('');await button('Drawings').click();
  await pg.locator('footer .timeline .seg button').nth(2).click();
  await pg.waitForFunction(()=>document.querySelector('canvas')?.dataset.tileProbe,null,{timeout:90000});
  const probe=await pg.locator('canvas').evaluate(c=>JSON.parse(c.dataset.tileProbe));const box=await pg.locator('canvas').boundingBox();
  const tx=box.x+probe[0]*box.width,ty=box.y+probe[1]*box.height;
  for(const [dx,dy] of [[0,0],[2,0],[-1,2],[3,-2],[-2,-2]]){
    await pg.mouse.click(tx+dx,ty+dy);
    if(await button('Isolate roof course').count())break;
  }
  await check('selectedTile',await pg.locator('.info h2').innerText());
  await button('Isolate roof course').click();const counts=await pg.locator('.info table').innerText();await check('courseSelection',counts);
  await pg.locator('.info .actions button').filter({hasText:/Show all/i}).first().click();
  await button('Assembly').click();
  await pg.locator('.menu>button').click();
  const [download]=await Promise.all([pg.waitForEvent('download',{timeout:135000}),pg.locator('.dropdown button').filter({hasText:'GLB'}).first().click()]);
  const bytes=await fs.readFile(await download.path());await check('download',{name:download.suggestedFilename(),magic:bytes.toString('ascii',0,4),size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
}catch(err){report.failure=String(err);console.error(report.failure); await check('lastDOM',await pg.locator('.info').allInnerTexts().catch(()=>[]));}
finally{await write();await browser.close();}
if(report.failure || report.pageErrors.length)process.exitCode=1;
