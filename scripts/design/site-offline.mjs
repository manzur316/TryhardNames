// Render the production bundle in isolated Chrome. All requests are intercepted.
// No listener, test accounts, backend connection, or writes to application data.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { communityEnabled } from '../../apps/web/src/config/communityRelease.js';
const { chromium } = await import(process.argv[2] || 'playwright-core');
const dist = resolve('apps/web/dist');
const out = process.argv.includes('--review-only')
  ? resolve('node_modules','tn-site-review-'+Date.now())
  : resolve('docs/design/site-review');
await mkdir(out,{ recursive:true });
const origin = 'https://www.tryhardnames.com';
const web = await chromium.launch({channel:'chrome',headless:true});
const failures = [];
const stats = [];
const paths = [...new Set([...Array.from((await readFile(resolve(dist,'sitemap.xml'),'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g),m=>new URL(m[1]).pathname),
  ...(communityEnabled?['/players']:[]),'/leaderboards','/gaming-passport','/sign-in','/sign-up','/favorites','/account','/about','/contact','/terms-of-service','/privacy-policy','/404'])];
const full = process.argv.includes('--all');
const onlyMenu = process.argv.includes('--menu');
const samples = new Set(['/','/players','/gaming-passport','/nickname-symbols','/stylish-text-generator','/roblox-names','/gamer-names','/valorant/sweaty','/favorites','/sign-in']);
try {
  const context = await web.newContext({ serviceWorkers:'block', reducedMotion:'reduce' });
  // Assert copy requests in the isolated document without touching the owner's clipboard.
  await context.addInitScript(() => {
    let copy = '';
    Object.defineProperty(navigator,'clipboard',{value:{
      writeText: async value => { copy = value; },
      readText: async () => copy,
    }});
  });
  await context.route('**/*',async route=>{
    const request=route.request(), url = new URL(request.url());
    if(url.origin!==origin || request.method()!=='GET') return route.abort();
    const local = resolve(dist,'.'+decodeURIComponent(url.pathname));
    if(local!==dist && !local.startsWith(dist+sep)) return route.abort();
    if(request.isNavigationRequest()) {
      const pre=local===dist?resolve(local,'index.html'):local+'.html';
      return route.fulfill({path:existsSync(pre)?pre:resolve(dist,'_app.html'),contentType:'text/html'});
    }
    if(!existsSync(local))return route.abort();
    return route.fulfill({path:local}).catch(()=>route.abort());
  });
  const page=await context.newPage();
  page.on('pageerror', e=>failures.push([page.url(),e.message.slice(0,170)]));
  page.setDefaultTimeout(5500);
  for(const width of (onlyMenu ? [390,1440] : [1440,390,768,320,1586])){
    await page.setViewportSize({width,height:width>800 ? 990 : width===768 ? 1024 : 844});
    for(const path of (onlyMenu ? ['/stylish-text-generator'] : full && [390,1440].includes(width) ? paths : ['/'])){
      try{
        await page.goto(origin+path,{waitUntil:'domcontentloaded'});
        // Measure the interactive page after React replaces the initial anonymous HTML.
        await page.locator('#root:not([data-prerendered]) .tn-site').waitFor();
        if (path==='/gaming-passport') await page.locator('.gp-workspace').waitFor();
        await page.locator('.tn-site main h1, .tn-site main [role="alert"],.tn-site main .gp-workspace').first().waitFor({timeout:2300}).catch(()=>{});
        await page.evaluate(async()=>{await document.fonts.ready; await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
        const check = await page.evaluate(()=>{
          const h=document.querySelector('main h1');
          const overflow=Array.from(document.querySelectorAll('main a,main button,main h1,main input,main article')).filter(el=>{
            const r=el.getBoundingClientRect();
            if(el.closest('details:not([open])>:not(summary)'))return false;
            const carousel=el.closest('.snap-x');
            if(carousel && getComputedStyle(carousel).overflowX==='auto'){
              const rail=carousel.getBoundingClientRect();
              return rail.left< -3 || rail.right>innerWidth+3 || r.width>rail.width+1;
            }
            return r.width>0&&(r.left< -3||r.right>innerWidth+3);
          }).map(el=>el.className?.toString().slice(0,50)).slice(0,3);
          return {title:h?.textContent?.slice(0,64),wide:document.documentElement.scrollWidth-innerWidth,overflow};
        });
        if(check.wide>1 || check.overflow.length) failures.push([path,width,check]);
        stats.push([path,width,check.title || '(no heading)']);
        if(path==='/'){
          for(const [name,css] of [['generator','.tn-generator-hero'],['explore','.tn-explore'],['picks','.tn-picks']]){
            const block=page.locator(css);
            await block.scrollIntoViewIfNeeded();
            await block.evaluate(async el=>Promise.all([...el.querySelectorAll('img')].map(img=>img.decode().catch(()=>{}))));
            await block.screenshot({path:resolve(out,name+'-'+width+'.png'),style:'.tn-header { visibility:hidden }'});
          }
          await page.evaluate(()=>window.scrollTo(0,0));
          await page.screenshot({path:resolve(out,'home-'+width+'.png')});
          if ([390,1586].includes(width)) {
            const bottom = await page.locator('.tn-picks').evaluate(el => Math.ceil(el.getBoundingClientRect().bottom + window.scrollY + 52));
            await page.screenshot({path:resolve(out,'home-sections-'+width+'.png'),fullPage:true,clip:{x:0,y:0,width,height:bottom}});
          }
          await page.locator('.tp-lead button').click();
          assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'VoidX');
          await page.locator('.tn-generator-hero button[role=switch]').first().click();
          await page.getByRole('button',{name:'Generate 10',exact:true}).click();
          await page.locator('.tn-generator-hero .tn-copy').first().click();
          assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).length>1);
          assert.equal(await page.locator('.tn-explore a').count(),19);
          assert.equal(await page.locator('.tn-more li').count(),9);
          if(process.argv.includes('--interactions')) {
            const save = page.locator('.tn-caption .tn-save');
            await save.click();
            await page.locator('.tn-caption [aria-pressed=true]').waitFor();
            await save.click();
            await page.locator('.tn-caption [aria-pressed=false]').waitFor();
            await page.locator('.tn-buttons button').first().click();
            assert.equal(await page.locator('.tn-more li').count(),0);
            const appearance=page.getByRole('button',{name:'Toggle dark mode'});
            await appearance.click();
            await page.locator('html:not(.dark)').waitFor();
            await page.evaluate(()=>window.scrollTo(0,0));
            const light=await page.locator('.tn-site').evaluate(el=>getComputedStyle(el).backgroundColor);
            assert.equal(light,'rgb(239, 248, 251)');
            if(width===390 || width===1440) await page.screenshot({path:resolve(out,'light-'+width+'.png')});
            await appearance.click();
            await page.locator('html.dark').waitFor();
            const menu=page.getByRole('button',{name:'Community and more'});
            await menu.click();
            await page.locator('#tn-explore a[href="/gaming-passport"]').waitFor();
            assert.equal(await page.locator('#tn-explore a[href="/players"]').count(),communityEnabled?1:0);
            await page.keyboard.press('Escape');
            await page.locator('#tn-explore').waitFor({state:'hidden'});
            await page.locator('.ex-identity').click();
            await page.locator('#gp-alias:focus').waitFor();
            await page.goto(origin+'/stylish-text-generator');
            await page.locator('#root:not([data-prerendered]) #text-input').fill('AquaPilot');
            await page.locator('.tn-crosslinks a[href="/gaming-passport#gp-alias"]').click();
            await page.locator('#gp-alias:focus').waitFor();
            assert.equal(page.url(),origin+'/gaming-passport#gp-alias');
            assert.notEqual(await page.locator('#gp-alias').inputValue(),'AquaPilot');
            assert.equal(await page.locator('.gp-alias-offer bdi').textContent(),'AquaPilot');
            await page.getByRole('button',{name:'Use this alias'}).click();
            assert.equal(await page.locator('#gp-alias').inputValue(),'AquaPilot');
          }
        }else if(samples.has(path)){
          if(path==='/stylish-text-generator'){
            const menu=page.locator('.tn-actions details summary').first();
            await menu.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
            if (onlyMenu) await page.screenshot({path:resolve(out,'menu-'+width+'.png')});
            await menu.click();
            const bounds=await page.locator('.tn-actions details button').first().boundingBox();
            if(!bounds || bounds.x<0 || bounds.x+bounds.width>width+1)failures.push([path,width,'More menu outside viewport']);
            await menu.click();
            await page.evaluate(()=>window.scrollTo(0,0));
          }
          await page.screenshot({path:resolve(out,path.slice(1).replaceAll('/','-')+'-'+width+'.png')});
        }
      } catch(error){failures.push([path,width,String(error).slice(0,onlyMenu ? 1000 : 250)]);}
    }
  }
  if(full) await writeFile(resolve(out,'routes.json'),JSON.stringify({stats,failures},null,2)+'\n');
  console.log(stats.length+' page/width pairs, '+failures.length+' issues.',JSON.stringify(failures.slice(0,9)),pathToFileURL(out).href);
  if(failures.length) process.exitCode=1;
} finally { await web.close(); }
