import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// In-memory component exercise, with no app, network, database, user account or local server.
const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const {outputFiles} = buildSync({
  alias:{'@':root+'src'},
  stdin:{resolveDir:root,loader:'jsx',contents:`
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import ProgressPanel from './src/community/ProgressPanel.jsx';
    import Scene from './src/gaming-passport/components/PassportIdentityScene.jsx';
    const root = createRoot(document.getElementById('panel'));
    window.requests = [];
    window.cover = shared => root.render(<div className="gp-public"><Scene alias="NovaVale" slug="novavale" publicPresentation
      scene={{themeId:'theme.obsidian-pulse', accent:'cyan'}}
      progress={{shared,title:'Veteran',cosmetic:{frame:'frame_aurora',background:'background_eclipse'}}}
      community={<ProgressPanel data={{shared,rank:'diamond',level:20,xp:1990,minXp:1500,nextXp:2400,nextRank:'master'}}/>}
    /></div>);
    window.draw = (owner, xp, previous = 4, listed = true) => root.render(<ProgressPanel owner={owner} data={{
      listed, position:2, positionHistory:[
        {day:'2026-12-21',rank:2,platforms:3}, {day:'2026-12-18',rank:previous,platforms:2},
      ],
      shared:true, rank:'silver', level:Math.floor(xp / 100)+1, xp, minXp:250, nextXp:500, nextRank:'gold',
      season:{ id:'2026-12',xp:50,endsAt:'2027-01-01T00:00:00Z' },
      badges:['collector','early_adopter','founder','season_2026-11'],weekDays:2,seasonDays:5,
      history:[{key:'create',xp:10,at:'2026-12-01T00:00:00Z'}],
      archive:[{id:'2026-11',rank:3,xp:30}],
      missions:[{key:'check_in',period:'day',xp:10,done:xp>=400},{key:'weekly',period:'week',xp:30,done:false},{key:'season',period:'month',xp:75,done:false}],
      rewards:[{id:'title_scout',type:'title',label:'Scout',unlocked:true},{id:'frame_aurora',type:'frame',label:'Aurora',unlocked:true},{id:'background_eclipse',type:'background',label:'Eclipse',unlocked:false}]
    }} onAction={async(action,value) => {window.requests.push([action,value]);if(action==='check_in')window.draw(true,400)}}/>);
    window.draw(true,390);
  `},bundle:true,write:false,outdir:'unused',define:{'process.env.NODE_ENV':'"production"'},
});
const browser = await chromium.launch({ channel:'chrome',headless:true });
try {
  const page = await browser.newPage({offline:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  await page.route('**/*',route=>{
    const path = new URL(route.request().url()).pathname;
    if (!/^\/passport\/(?:(?:ranks|badges|rewards)\/)?[a-z_.-]+\.webp$/.test(path)) return route.abort();
    return route.fulfill({ body: readFileSync(root+'public'+path), contentType:'image/webp' });
  });
  await page.setContent('<!doctype html><base href="https://offline.invalid/"><style>*{box-sizing:border-box}body{margin:0;background:#030611}</style><div id="panel"></div>');
  for(const f of outputFiles) {
    if(f.path.endsWith('.js')) await page.addScriptTag({ content:f.text });
    else await page.addStyleTag({ content:f.text });
  }
  await page.getByText('Rewards',{exact:true}).click();
  await page.getByText('Passport rank guide',{exact:true}).click();
  await page.getByText('XP history',{exact:true}).click();
  await page.getByText('Season archive',{exact:true}).click();
  const archiveLink = page.getByRole('link',{name:'View standings for season 2026-11'});
  await archiveLink.focus();
  assert.equal(await archiveLink.getAttribute('href'),'/leaderboards?board=archive&season=2026-11');
  assert(await archiveLink.evaluate(el=>el===document.activeElement && el.getBoundingClientRect().height>=44));
  await page.locator('.pp-positions summary').click();
  await page.getByText('Up 2 places since Dec 18, 2026').waitFor();
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:1200});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    if (process.argv[3]) await page.screenshot({path:process.argv[3]+'-'+width+'.png',fullPage:true});
  }
  await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  assert.equal(await page.locator('.pp-pins img').count(),4);
  assert.equal(await page.getByText('Level up!',{exact:false}).count(),0);
  await page.getByRole('button',{name:'Check in'}).click();
  await page.getByText('Level up! Level 5').waitFor();
  assert.equal(await page.locator('.pp-notice strong').evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.getByRole('button',{name:'Equip Aurora'}).click();
  assert.equal(await page.getByRole('button',{name:'Locked Eclipse'}).isDisabled(),true);
  assert.deepEqual(await page.evaluate(()=>window.requests),[['check_in',''],['equip','frame_aurora']]);
  await page.evaluate(()=>window.draw(true,400,2));
  await page.getByText('Unchanged since Dec 18, 2026').waitFor();
  await page.evaluate(()=>window.draw(true,400,1));
  await page.getByText('Down 1 place since Dec 18, 2026').waitFor();
  await page.evaluate(()=>window.draw(true,400,null));
  await page.locator('.pp-change').waitFor({state:'detached'});
  assert.equal(await page.locator('.pp-positions li').count(),1);
  await page.evaluate(()=>window.draw(true,400,3,false));
  await page.locator('.pp-positions').waitFor({state:'detached'});
  await page.evaluate(()=>window.draw(false,400));
  await page.locator('button').first().waitFor({ state:'detached' });
  assert.equal(await page.locator('button').count(),0);
  assert.equal(await page.locator('.pp-positions').count(),0);
  await page.evaluate(()=>window.cover(true));
  await page.getByText('Veteran').waitFor();
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('.gp-scene img')].map(img=>img.decode())));
  for (const width of [390,1440]) {
    await page.setViewportSize({ width, height:620 });
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    if (process.argv[3]) await page.screenshot({path:process.argv[3]+'-cover-'+width+'.png'});
  }
  await page.evaluate(()=>window.cover(false));
  await page.getByText('Veteran').waitFor({state:'detached'});
  assert.equal(await page.locator('.gp-scene [src*="/rewards/"]').count(),0);
  console.log('Progress panel offline checks passed.');
} finally {
  await browser.close();
}
