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
  const months = ['2027-01','2026-12'];
  const archiveCalls = [];
  let closed = true;
  const origin = 'https://www.tryhardnames.com';
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.pathname === '/rest/v1/rpc/discover_players') {
      const headers = {'access-control-allow-origin':'*'};
      if (request.method()==='OPTIONS') return route.fulfill({status:204,headers:{
        ...headers,'access-control-allow-methods':'POST',
        'access-control-allow-headers':request.headers()['access-control-request-headers'] || '*',
      }});
      const input = request.postDataJSON();
      if (input.mode === 'archive' || input.mode?.startsWith('archive:')) {
        archiveCalls.push(input);
        const season = closed ? input.mode.split(':')[1] || months[0] : null;
        const latest = season === months[0];
        const total = !closed ? 0 : latest ? 25 : 2;
        const offset = input.page_no * 24;
        const players = Array.from({length:Math.min(24,total-offset)},(_,i)=>{
          const rank = offset+i+1;
          const alias = (latest ? 'PilotJan' : 'PilotDec') + rank;
          return {alias,slug:alias.toLowerCase(),providers:['steam'],rank,score:(latest ? 901 : 501)-rank};
        });
        return route.fulfill({json:{players,total,me:null,seasons:closed ? months : [],season},headers});
      }
      const players = ['SkyPilot','Nova'].slice(0,count).map((alias,i)=>({
        alias,slug:alias.toLowerCase(),providers:['steam','osu','roblox','bungie'].slice(i),rank:i+1,
        avatarFrameId:'christmas-noel',backgroundId:'sky-islands',gameTitles:['Game A','Game B'],
      }));
      return route.fulfill({json:{players,total:players.length,me:null},headers});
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
  const board = page.getByRole('combobox',{name:'Leaderboard type'});
  const season = page.getByRole('combobox',{name:'Closed season'});
  const rows = page.locator('.dc-results li');
  async function checkArchive(mode, pageNo, alias, score, size) {
    await rows.first().getByText(alias,{exact:true}).first().waitFor();
    assert.equal(await rows.count(),size);
    assert.match(await rows.first().locator('.dc-score,.dc-place > span').textContent(),new RegExp(score+'\\s*XP'));
    assert.equal(await rows.first().locator('.dc-position,.dc-place strong').textContent(),'#'+(pageNo*24+1));
    assert.deepEqual(archiveCalls.at(-1),{mode,term:'Pilot',platform:'steam',page_no:pageNo});
    const params = new URL(page.url()).searchParams;
    assert.equal(params.get('board'),'archive');
    assert.equal(params.get('season'),mode.split(':')[1] || null);
    assert.equal(params.get('page'),pageNo ? String(pageNo+1) : null);
    assert.equal(params.get('platform'),'steam');
    assert.equal(params.get('q'),'Pilot');
    assert.equal(await board.inputValue(),'archive');
    const options = await season.locator('option').evaluateAll(opts=>opts.map(o=>[o.value,o.label]));
    assert.deepEqual(options.map(([id])=>id),months);
    assert.deepEqual(options.map(([,label])=>label),['January 2027','December 2026']);
    assert((await page.locator('.dc-meta h2').textContent()).includes(mode==='archive'?'January 2027':'December 2026'));
    assert.equal(await season.inputValue(),mode.split(':')[1] || months[0]);
  }
  async function captureArchive(month) {
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:900});
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
      const layout=await season.evaluate(el=>{
        const rect=el.getBoundingClientRect();
        return {left:rect.left,right:rect.right,width:rect.width,overflow:document.documentElement.scrollWidth-innerWidth,
          clipped:[...document.querySelectorAll('.dc-score,.dc-place,.dc-visit,.dc-meta')].some(t=>t.scrollWidth>t.clientWidth+1)};
      });
      assert(layout.width>0 && layout.left>=0 && layout.right<=width+1 && layout.overflow<=0 && !layout.clipped,JSON.stringify({month,width,layout}));
      if([390,1440].includes(width)) await page.screenshot({path:resolve(out,'archive-'+month+'-'+width+'.png')});
      checks++;
    }
  }
  await page.goto(origin+'/leaderboards?q=Pilot&platform=steam');
  await board.selectOption('archive');
  await checkArchive('archive',0,'PilotJan1',900,24);
  await captureArchive(months[0]);
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await checkArchive('archive',1,'PilotJan25',876,1);
  await season.selectOption(months[1]);
  await checkArchive('archive:'+months[1],0,'PilotDec1',500,2);
  await captureArchive(months[1]);
  await page.reload();
  await checkArchive('archive:'+months[1],0,'PilotDec1',500,2);
  await board.selectOption('rank');
  await rows.first().getByText('SkyPilot',{exact:true}).first().waitFor();
  assert.equal(await season.count(),0);
  assert(!new URL(page.url()).searchParams.has('season'));
  closed=false;
  await page.goto(origin+'/leaderboards?board=archive');
  await page.getByText('No seasons have closed yet.',{exact:true}).waitFor();
  assert(await season.isDisabled());
  assert.equal(await rows.count(),0);
  assert.equal(await season.locator('option[value]:not([value=""])').count(),0);
  assert.deepEqual(errors,[]);
  console.log(checks+' layouts passed, including a single result, a two-player comparison and closed seasons.');
} finally { await browser.close(); }
