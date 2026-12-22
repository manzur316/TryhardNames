// Run after npm run build. The browser only gets files from the compiled web app.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import(process.argv[2] || 'playwright-core');
const out = process.argv[3];
if (out) await mkdir(out, {recursive: true});
const dist = fileURLToPath(new URL('../dist', import.meta.url));
const origin = 'https://offline.invalid';
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  const page = await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',offline:true});
  page.setDefaultTimeout(5500);
  const errors = [];
  const assets = [];
  page.on('pageerror',e=>errors.push(e.message.slice(0,100)));
  await page.route('**/*', route => {
    const r=route.request(), url=new URL(r.url());
    if (r.method() !== 'GET' || url.origin !== origin) return route.abort();
    assets.push(url.pathname);
    const path=resolve(dist,url.pathname === '/' ? 'index.html' : url.pathname.slice(1));
    if (!path.startsWith(dist+sep)) return route.abort();
    return route.fulfill({path}).catch(()=>route.abort());
  });
  await page.goto(origin+'/');
  const cta = page.locator('.tn-pass-open');
  await cta.waitFor();
  const shot = async name => { if (out) await page.screenshot({ path:join(out,name+'.png') }); };
  const settle = async () => page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
  });
  const sizes=[390,1440,768,320,360,381,414,529,530,640,700,701,740,799,800,900,930,979,980,1024,1100,1199,1200,1280,1536,1920];
  for(const width of sizes) {
    await page.setViewportSize({width,height:width<701?844:width<1024?1024:900});
    await settle();
    if([320,390,701,768,800,1440].includes(width)) await shot('home-'+width);
    const issues = await page.evaluate(()=>{
      const one=s=>document.querySelector(s);
      const box=s=>one(s).getBoundingClientRect();
      const failures=[];
      if (document.documentElement.scrollWidth>innerWidth) failures.push('page width');
      const links=[...document.querySelectorAll('.tn-tabs a')].map(el=>el.getBoundingClientRect());
      const word=box('.tn-header .tn-brand'), menu=box('.tn-header-actions'), tab=box('.tn-tabs');
      if(word.right>menu.left||menu.right>innerWidth) failures.push('header width');
      if(word.bottom>tab.top && (word.right>links[0].left || links.at(-1).right>menu.left)) failures.push('header overlap');
      if(links.some((r,i)=>r.width<44||r.height<44||r.right>innerWidth||(i&&links[i-1].right>r.left))) failures.push('tabs');
      for(const s of ['.tn-pass-open','.tn-pass-browse','.tn-pass-identity bdi','.tn-pass-copy h2','.tn-wordmark','.tn-output-name']) {
        const el=one(s);
        if(el.scrollWidth>el.clientWidth+1 && el.clientWidth) failures.push(s);
      }
      if(box('.tn-pass-card').bottom>box('.tn-pass-spot').bottom || box('.tn-pass-card').top<box('.tn-pass-spot').top) failures.push('card crop');
      if(box('.tn-pass-open').height<44 || box('.tn-pass-browse').height<44) failures.push('targets');
      if(getComputedStyle(one('.tn-pass-card')).transitionDuration!=='0s') failures.push('motion');
      return failures;
    });
    assert.deepEqual(issues,[],String(width)+' px '+issues.join(','));
  }
  assert.equal(await page.locator('.tn-pass-browse').getAttribute('href'),'/players');
  assert.equal(await page.locator('.tn-pass-platforms img').evaluateAll(nodes=>nodes.length===4&&nodes.every(n=>n.naturalWidth>0)),true);
  for(const [width,height] of [[320,740],[375,760],[390,844],[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await settle();
    const bottom = await page.locator('.tn-pass-actions').evaluate(el=>Math.ceil(el.getBoundingClientRect().bottom));
    assert.ok(bottom<=height, width+' x '+height+' CTA bottom '+bottom);
    if (width===1366 || width===320) await shot('compact-'+width);
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('.tn-pass-spot').scrollIntoViewIfNeeded();
  for(const [selector,target] of [['.tn-pass-card','/gaming-passport'],['.tn-pass-browse','/players']]) {
    assert.equal(await page.locator(selector).evaluate(el=>{
      const rect=el.getBoundingClientRect();
      return document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)?.closest('a')?.pathname;
    }),target);
  }
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await page.getByRole('button',{name:'Toggle dark mode'}).click();
  await settle();
  await shot('home-light-390');
  await page.getByRole('button',{name:'Toggle dark mode'}).click();
  const preview=page.locator('.tn-pass-identity bdi');
  const compare=async()=>{
    const selected=await page.locator('.tn-output-name').textContent();
    assert.equal(await preview.textContent(),selected);
    return selected;
  };
  await compare();
  for(const label of ['Numbers','Symbols']) {
    await page.getByRole('switch',{name:label}).click();
    await compare();
  }
  await page.getByRole('button',{name:'Generate 10'}).click();
  assert.equal(await page.locator('.tn-more li').count(),9);
  await compare();
  await page.getByRole('button',{name:'Generate again'}).click();
  const name=await compare();
  await page.getByRole('switch',{name:'Symbols'}).focus();
  await page.keyboard.press('Tab');
  assert.ok(await cta.evaluate(a=>a===document.activeElement));
  assert.equal(await cta.evaluate(a=>getComputedStyle(a).outlineStyle),'solid');
  const editorChunks = () => assets.filter(path=>/^\/assets\/PassportWorkspace-.*\.js$/.test(path));
  assert.deepEqual(editorChunks(), [], 'The generator should not load the private editor');
  await page.keyboard.press('Enter');
  await page.locator('.gp-alias-offer').waitFor();
  assert.equal(editorChunks().length,1);
  assert.equal(new URL(page.url()).pathname,'/gaming-passport');
  assert.equal(new URL(page.url()).search,'');
  assert.equal(await page.locator('.gp-alias-offer bdi').textContent(),name);
  const alias=page.locator('#gp-alias');
  const original=await alias.inputValue();
  assert.notEqual(original,name);
  await page.getByRole('button',{name:'Dismiss', exact:true}).click();
  assert.equal(await alias.inputValue(),original);
  await page.locator('.tn-header .tn-brand').click();
  await cta.waitFor();
  await page.locator('.tn-passport-tab').click();
  await alias.waitFor();
  assert.equal(await page.locator('.gp-alias-offer').count(),0);
  assert.equal(await page.locator('.tn-passport-tab').getAttribute('aria-current'),'page');
  await page.locator('.tn-header .tn-brand').click();
  const next=await compare();
  await cta.click();
  await page.getByRole('button',{name:'Use this alias'}).click();
  assert.equal(await alias.inputValue(),next);
  assert.equal(editorChunks().length,1, 'Reuse the editor when returning');
  await page.getByRole('button',{name:'Use Moonlit avatar'}).click();
  const portrait=page.locator('.gp-avatar-frame img').first();
  await portrait.evaluate(img => img.decode());
  assert.equal(await portrait.evaluate(img => new URL(img.currentSrc).pathname),'/art/moonlit-portrait.webp');
  assert.equal(await portrait.getAttribute('src'),'/passport/moonlit-avatar.webp');
  assert.ok(!assets.includes('/passport/moonlit-avatar.webp'), 'DPR 1 only needs the small portrait');
  assert.deepEqual(errors,[]);
  console.log('PASS · home and Passport · '+sizes.length+' widths, both themes, generator, keyboard, dismiss and accept');
} finally { await browser.close(); }
