// NODE_CHROME_MODULE and NODE_PLAYWRIGHT_MODULE can point at existing installations.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
const {chromium} = await import(process.env.NODE_PLAYWRIGHT_MODULE || 'playwright-core');
const {default:runtime} = await import(process.env.NODE_CHROME_MODULE || '@sparticuz/chromium');
const root = path.resolve(process.argv[2] || 'dist'), out = path.resolve(process.argv[3] || '../validation/browser.json');
const browser=await chromium.launch({executablePath:await runtime.executablePath(), args:runtime.args, headless:true});
const pg=await browser.newPage({viewport:{width:1210,height:834},deviceScaleFactor:2,isMobile:true,hasTouch:true});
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
report.method='Tablet viewport and touch layout in Chromium using SwiftShader. Device pixels and viewport are emulated. This is not a physical Safari/M-series benchmark.';
report.viewport='1210x834 then 834x1210, DPR=2, WebGL performance preset.';
try {
  await pg.goto('http://gate.test/?audit&quality=performance');
  await pg.getByRole('button',{name:'English',exact:true}).tap();
  await pg.waitForFunction(()=>document.querySelector('canvas')?.dataset.drawnTier==='light',null,{timeout:150000});
  for(const [name,size] of [['landscape',{width:1210,height:834}],['portrait',{width:834,height:1210}]]){
    await pg.setViewportSize(size);
    await pg.waitForFunction(w=>document.documentElement.clientWidth===w,size.width,{timeout:20000});
    await pg.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const m=await pg.evaluate(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect();
      return {innerWidth,innerHeight,overflowItems:[...document.querySelectorAll('header,footer,header *,footer *')].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+1).slice(0,8).map(e=>e.className || e.tagName),clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,deviceDpr:devicePixelRatio,raster:[c.width,c.height],css:[r.width,r.height],tileDetail:c.dataset.tileDetail,drawnTier:c.dataset.drawnTier,touch:navigator.maxTouchPoints};});
    report.checks[name]=m;console.log(name,JSON.stringify(m));
    if(name==='landscape' && process.env.NDM_TABLET_IMAGE){
      const data=await pg.locator('canvas').evaluate(c=>c.toDataURL('image/jpeg',.87));
      await fs.writeFile(process.env.NDM_TABLET_IMAGE,Buffer.from(data.split(',')[1],'base64'));
    }
  }
  await pg.getByRole('button',{name:'Exploded view',exact:true}).tap();
  await pg.waitForFunction(()=>document.querySelector('canvas')?.dataset.mode==='explode',null,{timeout:120000});
  report.checks.touchExplode=true;
} catch (e){report.failure=String(e);console.error(report.failure);}
finally{await fs.writeFile(out,JSON.stringify(report,null,2));await browser.close();}
