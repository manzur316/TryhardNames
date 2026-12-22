// Run against the compiled app with both VITE_SUPABASE_* values pointing at
// inert offline test configuration. Every request is fulfilled locally or blocked.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
const { chromium } = await import(process.argv[2] || 'playwright-core');
const dist = resolve('apps/web/dist');
const out = resolve('node_modules/tn-discovery-layout');
await mkdir(out,{recursive:true});
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  const context = await browser.newContext({serviceWorkers:'block', reducedMotion:'reduce'});
  let count = 1;
  const origin = 'https://www.tryhardnames.com';
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.pathname === '/rest/v1/rpc/discover_players') {
      const players = ['SkyPilot','Nova'].slice(0,count).map((alias,i)=>({
        alias,slug:alias.toLowerCase(),providers:['steam','osu','roblox','bungie'].slice(i),rank:i+1,
        avatarFrameId:'christmas-noel',backgroundId:'sky-islands',gameTitles:['Game A','Game B'],
      }));
      return route.fulfill({json:{players,total:players.length,me:null},headers:{'access-control-allow-origin':'*'}});
    }
    if (url.origin!==origin || request.method()!=='GET') return route.abort();
    const path=resolve(dist,request.isNavigationRequest()?'_app.html':'.'+decodeURIComponent(url.pathname));
    if (!path.startsWith(dist+sep) || !existsSync(path)) return route.abort();
    return route.fulfill({path});
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message.slice(0,120)));
  let checks=0;
  for (count of [1,2]) {
    for (const path of ['/leaderboards','/players']) {
      await page.goto(origin+path);
      await page.locator('.dc-results li').first().waitFor();
      assert.equal(await page.locator('.dc-results li').count(),count);
      assert.equal(await page.locator('.dc-spotlight').count(),count===1?1:0);
      assert.equal(await page.locator('.dc-ranks input').count(),count>1 && path==='/leaderboards'?count:0);
      for (const width of [320,390,768,1024,1440]) {
        await page.setViewportSize({width,height:900});
        await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
        const result=await page.evaluate(()=>({
          overflow:document.documentElement.scrollWidth>innerWidth,
          clipped:[...document.querySelectorAll('.dc-score,.dc-place,.dc-visit,.dc-spotlight')].filter(t=>t.scrollWidth>t.clientWidth+1).map(t=>t.className),
          units:[...document.querySelectorAll('.dc-score')].map(el=>el.getBoundingClientRect().height-el.firstElementChild.getBoundingClientRect().height),
        }));
        assert(!result.overflow && !result.clipped.length && result.units.every(h=>h<28),JSON.stringify({count,path,width,result}));
        if([390,1440].includes(width)) await page.screenshot({path:resolve(out,path.slice(1)+'-'+count+'-'+width+'.png')});
        checks++;
      }
      if(path==='/leaderboards'&&count===2){
        for(const box of await page.locator('.dc-ranks input').all()) await box.check();
        assert.match(await page.locator('.dc-comparison').innerText(),/leads by 1 place/);
      }
    }
  }
  assert.deepEqual(errors,[]);
  console.log(checks+' layouts passed, including a single result and a two-player comparison.');
} finally { await browser.close(); }
