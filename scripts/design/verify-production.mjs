// Anonymous browser, read-only public requests. No sign-in, analytics, drafts or API writes.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const { chromium } = await import(process.argv[2] || 'playwright-core');
const base = 'https://www.tryhardnames.com';
const out = resolve('node_modules/tn-live-release');
await mkdir(out,{recursive:true});
const browser = await chromium.launch({channel:'chrome', headless:true});
try {
  const context = await browser.newContext({serviceWorkers:'block', reducedMotion:'reduce'});
  await context.route('**/*',route=>{
    const r = route.request();
    return r.method()==='GET' && new URL(r.url()).origin===base ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message.slice(0,100)));
  page.on('response',r=>{
    const u = new URL(r.url());
    if(u.origin===base && r.status()>=400 && !u.pathname.startsWith('/id/')) errors.push([u.pathname,r.status()]);
  });
  page.setDefaultTimeout(12500);
  for (const width of [1586,390,768]) {
    await page.setViewportSize({width,height:width>900?990:920});
    for (const [path,selector] of [['/','.ex-identity'],['/gaming-passport','.gp-workspace'],['/stylish-text-generator','#text-input'],['/nickname-symbols','.tn-preview'],['/fortnite/tryhard','main h1']]) {
      const r=await page.goto(base+path,{waitUntil:'domcontentloaded'});
      assert.equal(r.status(),200,path);
      assert.ok(!(await r.headerValue('x-robots-tag'))?.includes('noindex'));
      await page.locator('#root:not([data-prerendered]) '+selector).first().waitFor();
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),base+path);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      if (path==='/') {
        assert.equal(await page.locator('.tn-explore a').count(),19);
        await page.locator('.tn-explore').scrollIntoViewIfNeeded();
        await page.locator('.tn-explore').evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(img=>img.decode())));
        await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
        const bottom=await page.locator('.tn-picks').evaluate(el=>Math.ceil(el.getBoundingClientRect().bottom+scrollY+42));
        await page.screenshot({path:resolve(out,'home-'+width+'.png'),clip:{x:0,y:0,width,height:bottom},fullPage:true});
        await page.locator('.tn-generator-panel .tn-secondary').click();
        assert.equal(await page.locator('.tn-more li').count(),9);
        await page.locator('.ex-identity').click();
        await page.locator('#gp-alias:focus').waitFor();
      }
      if(path==='/gaming-passport') {
        assert.match(await r.text(),/How Gaming Passport works/);
        await page.screenshot({path:resolve(out,'passport-'+width+'.png')});
      }
      console.log(width,path,r.status());
    }
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
