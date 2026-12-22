// Only the local art catalogue and its optimized image assets, read into memory.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const { chromium }=await import(process.argv[2] || 'playwright-core');
const here=path=>fileURLToPath(new URL(path, import.meta.url));
const root=new URL('../../../',import.meta.url);
const allowed=/^\/(?:docs\/design\/(?:ranks|achievements)\/(?:index\.html|inventory\.js)|apps\/web\/public\/passport\/(?:badges|ranks)\/[a-z_]+(?:\.small)?\.webp)$/;
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
  const page=await browser.newPage({offline:true, reducedMotion:'reduce',viewport:{width:1260,height:640}});
  await page.route('**/*',async route=>{
    const path=new URL(route.request().url()).pathname;
    if (!allowed.test(path)) return route.abort();
    const type=path.endsWith('.html')?'text/html':path.endsWith('.js')?'text/javascript':'image/webp';
    await route.fulfill({body:await readFile(new URL(path.slice(1),root)),contentType:type});
  });
  await page.goto('https://offline.invalid/docs/design/ranks/index.html');
  assert.equal(await page.locator('main img').count(),10);
  await page.locator('#series').click();
  await page.locator('h1').filter({hasText:'Insignias de logros'}).waitFor();
  for (const width of [390,768,1260]){
    await page.setViewportSize({width,height:840});
    for (const size of [24,32,48,96,160,192]){
      await page.selectOption('#size',String(size));
      for (const color of ['blanco','negro']){
        await page.selectOption('#surface',color);
        await page.locator('#mask').setChecked(size===48);
        const scores=await page.evaluate(async()=>{
          const icons=Array.from(document.images);
          await Promise.all(icons.map(i=>i.decode()));
          return [document.documentElement.scrollWidth,icons.length,...icons.map(i=>i.width),icons[0].naturalWidth];
        });
        assert.deepEqual(scores,[width,4,size,size,size,size,size<=48?96:384]);
        if(width===1260 && ((color==='negro' && size===160)||(color==='blanco' && [24,48].includes(size))))
          await page.screenshot({path:here('check-'+size+'.png'),fullPage:true});
      }
    }
  }
  console.log('PASS · 36 checks for four achievements, 3 widths and 6 sizes');
}finally{await browser.close()}
