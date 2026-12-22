// Run with an isolated playwright-core installation and Chrome. No live Supabase calls.
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const out = join(root, '../../docs/design/discovery-review');
await mkdir(out, { recursive: true });
process.chdir(root);
const origin = 'http://127.0.0.1:4413';
const fixture = 'http://127.0.0.1:4414';
process.env.VITE_SUPABASE_URL = fixture;
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test';
const players = ['Aster','Luna','Orion','Vega','Zephyr','Skye'].map((alias,i) => ({
  alias, slug:alias.toLowerCase(), rank:[1,1,3,4,4,6][i],
  providers:['osu','steam','bungie','roblox'].slice([0,0,1,2,2,3][i]),
  backgroundId:['sakura-lake','luminous-grove','amethyst-citadel','sky-islands','lunar-falls','astral-nexus'][i],
  avatarFrameId:['inferno','verdant','astral','glacier','minimal','void'][i],
  avatarUrl:i===2 ? 'https://www.tryhardnames.com/passport/moonlit-avatar.webp' : null,
  gameTitles:i===2 ? ['Dota 2','Counter-Strike 2'] : [],
}));
const server = await createServer({cacheDir:'node_modules/.vite-discovery-review',server:{host:'127.0.0.1',port:4413,strictPort:true,hmr:false}});
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  await server.listen();
  const page=await browser.newPage({colorScheme:'dark',reducedMotion:'reduce'});
  page.setDefaultTimeout(8000);
  let last;
  await page.route('**/*', async route => {
    const url=new URL(route.request().url());
    if (url.origin===origin && !url.pathname.startsWith('/api/')) return route.continue();
    if (url.hostname==='fonts.gstatic.com'||url.hostname==='fonts.googleapis.com') return route.continue();
    if (url.origin!==fixture || !url.pathname.endsWith('/discover_players')) return route.abort();
    const {mode,term,platform,page_no}=last=route.request().postDataJSON();
    if (term==='error') return route.fulfill({status:429,json:{code:'PT429'}});
    let found=players.filter(p => (!platform || p.providers.includes(platform)) && (mode!=='featured'||p.rank===1)
      && (p.slug.includes(term.toLowerCase()) || p.gameTitles.join(' ').includes(term.replace(/^game:/,''))));
    if(term==='long')found=[{...players[0],alias:'A'.repeat(64),slug:'z'.repeat(32)}];
    if(term==='pages')found=Array.from({length:26},(_,i)=>({...players[0],slug:'test'+i}));
    return route.fulfill({json:{players:found.slice(page_no*24,page_no*24+24),total:found.length,me:term==='pages'?{slug:'test1',rank:1}:null}});
  });
  const loc = css => page.locator(css);
  async function capture(name, save) {
    const sizes=await page.evaluate(async()=>{
      const ready = Promise.all([document.fonts.ready, ...[...document.querySelectorAll('.discovery img')].filter(img=>img.getBoundingClientRect().top < innerHeight).map(img=>img.decode())]);
      await Promise.race([ready,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Fonts or visible images did not load')),4500))]);
      return [innerWidth,document.documentElement.scrollWidth,document.querySelector('.dc-ranks li:nth-child(2)')?.getBoundingClientRect().bottom];
    });
    console.log(name,sizes);
    assert.equal(sizes[0],sizes[1]);
    if(sizes[2])assert.ok(sizes[2]<page.viewportSize().height);
    if(save) await page.screenshot({path:join(out,name+'.png')});
  }
  await page.goto(origin+'/players',{waitUntil:'domcontentloaded'});
  for(const [width,height] of [[320,740],[768,1024],[1024,768],[1280,800],[1440,900],[390,844]]) {
    await page.setViewportSize({width,height});
    for(const route of ['players','leaderboards']) {
      await loc('.dc-hero nav a[href="'+('/'+route)+'"]').click();
      await loc((route==='players'?'.dc-grid':'.dc-ranks')+' li:nth-child(6)').waitFor();
      await capture(route+'-'+width,[390,768,1440].includes(width));
    }
  }
  await loc('.dc-passport').focus();
  await page.keyboard.press('Tab');
  assert.equal(await loc('.dc-filters input').evaluate(e=>e===document.activeElement),true);
  await loc('.dc-ranks input').nth(0).check();
  await loc('.dc-ranks input').nth(1).check();
  await page.getByText('Tied at #1').first().waitFor();
  await loc('.dc-comparison button').click();
  await loc('.dc-meta summary').click();
  await loc('.dc-meta details[open]').waitFor();
  await loc('select[aria-label=Platform]').selectOption('steam');
  await loc('.dc-ranks li:nth-child(3)').waitFor();
  assert.equal(last.mode,'rank');
  await loc('.dc-filters select').last().selectOption('platform');
  await loc('.dc-ranks li:nth-child(3)').waitFor();
  assert.equal(last.mode,'platform_rank');
  const search=loc('.dc-filters input');
  await search.fill('pages');
  await loc('.dc-pages button').last().click();
  await loc('.dc-pages button:disabled').last().waitFor();
  await loc('a[href="/id/test25"]').waitFor();
  // This browser fixture is anonymous even when the mock returns a personal rank.
  assert.equal(await loc('.dc-me').count(),0);
  assert.equal(last.page_no,1);
  await loc('.dc-pages button').first().click();
  await loc('a[href="/id/test0"]').waitFor();
  await loc('.dc-hero nav a').nth(1).click();
  await loc('.dc-grid li:nth-child(2)').waitFor();
  assert.equal(await loc('.dc-card').count(),2);
  await loc('.dc-hero nav a').first().click();
  await loc('.dc-grid li:nth-child(6)').waitFor();
  await loc('.dc-filters button').click();
  await search.fill('Dota');
  await loc('.dc-games').waitFor();
  assert.equal(last.term,'game:Dota');
  await loc('.dc-filters button').click();
  await search.fill('@luna');
  await loc('.dc-card[href="/id/luna"]').waitFor();
  assert.equal(last.term,'luna');
  await search.fill('error');
  await page.getByText(/Too many searches/).waitFor();
  await loc('.dc-notice button').click();
  await page.getByText(/Too many searches/).waitFor();
  await search.fill('absent');
  await page.getByText('Clear filters').click();
  await loc('.dc-grid li:nth-child(6)').waitFor();
  await page.getByLabel('Toggle dark mode').click();
  await search.fill('long');
  await loc('.dc-card strong[title^=AAAA]').waitFor();
  assert.equal(await loc('.dc-card').evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
  await capture('long-light',true);
  await loc('.dc-card').click();
  await page.waitForURL('**/id/'+'z'.repeat(32));
} finally {
  await browser.close();
  await server.close();
}
