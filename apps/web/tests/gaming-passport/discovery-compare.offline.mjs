// Run with Chrome and an optional playwright-core module URL. No server or live session.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import postcss from 'postcss';
import tailwind from 'tailwindcss';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const assets = resolve(root, 'public');
const out = process.argv[3];
if (out) await mkdir(out, { recursive:true });
const { css } = await postcss([tailwind({ content:[{ raw:'sr-only' }] })])
  .process('@tailwind base; @tailwind utilities;', { from:undefined });
const { outputFiles } = await build({
  stdin:{ resolveDir:root, loader:'jsx', contents:`
    import React from 'react';
    import { createRoot } from 'react-dom/client';
    import { BrowserRouter } from 'react-router-dom';
    import Page from './src/pages/LeaderboardsPage.jsx';
    window.me = { slug:'pilot-1', rank:1 };
    createRoot(document.querySelector('main')).render(<BrowserRouter><Page/></BrowserRouter>);
  ` },
  plugins:[{ name:'offline', setup(builder) {
    builder.onResolve({filter:/^@\/(core\/hooks\/useAuth|lib\/supabase\/client)\.js$/}, () => ({ path:'stub', namespace:'rpc' }));
    builder.onLoad({filter:/.*/, namespace:'rpc'}, () => ({contents:`
      export function useAuth() { return { session:location.search.includes('guest') ? null : {user:{id:'viewer'}} }; }
      const players = Array.from({length:26},(_,i) => ({
        slug:'pilot-'+(i+1), alias:'Pilot '+(i+1), providers:['steam'], rank:i+1
      }));
      export async function getSupabaseRuntime() {
        return { client:{ rpc:async(name,{term,page_no}) => {
          if (name !== 'discover_players') throw Error(name);
          const found = players.filter(p => p.slug.includes(term) && p.slug !== window.withdrawn);
          if (found.length === 1 && window.singleRank) found[0] = {...found[0],rank:window.singleRank};
          return {data:{players:found.slice(page_no*24,page_no*24+24), total:found.length, me:window.me}};
        }} };
      }
    `}));
  } }],
  alias:{ '@':join(root,'src') }, define:{ 'process.env.NODE_ENV':'"production"' },
  bundle:true, write:false, outdir:'unused', external:['/passport/*','/art/*'],
});

const chrome = await chromium.launch({channel:'chrome',headless:true});
try {
  const page = await chrome.newPage({offline:true, serviceWorkers:'block', reducedMotion:'reduce'});
  const origin = 'https://offline.invalid';
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(4000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/leaderboards') return route.fulfill({contentType:'text/html',
      body:'<!doctype html><html class="dark"><meta charset="utf-8"><style>'+css+outputFiles.find(f=>f.path.endsWith('.css')).text+
        '</style><main></main><script src="/app.js"></script></html>'});
    if (url.pathname === '/app.js') return route.fulfill({contentType:'text/javascript',body:outputFiles.find(f=>f.path.endsWith('.js')).text});
    const path = resolve(assets, '.' + url.pathname);
    return path.startsWith(assets + sep) ? route.fulfill({path}) : route.abort();
  });
  const mine = page.getByLabel('Use my rank');
  const rows = page.locator('.dc-ranks input');
  const compare = page.getByRole('button',{name:'Compare with my rank'});
  const refresh = values => page.evaluate(values => {
    Object.assign(window,values);
    document.dispatchEvent(new Event('visibilitychange'));
  }, values);
  async function checkLayout(name) {
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth - innerWidth),0);
    if (out) await page.screenshot({path:join(out,name+'-'+page.viewportSize().width+'.png')});
  }
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:900});
    await page.goto(origin+'/leaderboards');
    await rows.first().check();
    assert.equal(await mine.count(),0);
    await page.getByRole('button',{name:'Next'}).click();
    await mine.waitFor();
    assert.equal(await page.locator('input:checked').count(),0);
    await mine.check();
    await rows.first().check();
    await page.getByText('@pilot-1 leads by 24 places').waitFor();
    await checkLayout('page');
    await rows.last().check();
    await page.getByText('@pilot-1 leads by 25 places').waitFor();
    await rows.first().check();
    await refresh({withdrawn:'pilot-25'});
    await compare.waitFor();
    assert.equal(await page.getByText(/leads by/).count(),0);
    await compare.click();
    await page.getByText('@pilot-1 leads by 25 places').waitFor();
    await page.getByRole('button',{name:'Clear',exact:true}).click();
    await compare.waitFor();
    await page.getByRole('searchbox').fill('pilot-26');
    await page.locator('.dc-single').waitFor();
    await compare.click();
    await refresh({me:{slug:'pilot-1',rank:26}});
    await page.getByText('Tied at #26').waitFor();
    await checkLayout('tie');
    const place = page.locator('.dc-place');
    assert.equal(await place.getAttribute('data-podium'),null);
    assert.equal(await place.locator('svg').count(),0);
    const colors = new Set([await place.evaluate(el => getComputedStyle(el).color)]);
    for (const rank of [1,2,3]) {
      await refresh({singleRank:rank});
      await place.getByText('#'+rank,{exact:true}).waitFor();
      assert.equal(await place.getAttribute('data-podium'),String(rank));
      assert.equal(await place.locator('svg').count(),1);
      colors.add(await place.evaluate(el => getComputedStyle(el).color));
      await checkLayout('podium-'+rank);
    }
    assert.equal(colors.size,4);
    await refresh({me:null});
    await page.locator('.dc-me').waitFor({state:'detached'});
    assert.equal(await page.locator('.dc-comparison').count(),0);
    console.log('Comparison passed at',width);
  }
  await page.goto(origin+'/leaderboards?guest=1&q=pilot-26');
  await page.locator('.dc-single').waitFor();
  assert.equal(await page.locator('.dc-me,.dc-comparison').count(),0);
  assert.deepEqual(errors,[]);
} finally {
  await chrome.close();
}
