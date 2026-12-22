// A single owner panel in memory. No server, real profiles, clipboard or share targets.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const { outputFiles } = await build({
  stdin: { resolveDir:root, loader:'jsx', contents:`
    import { createRoot } from 'react-dom/client';
    import { MemoryRouter } from 'react-router-dom';
    import CommunityPanel from './src/community/CommunityPanel.jsx';
    const owner = { id:'one', ownerId:'local', status:'published', slug:'local', updatedAt:'first', alias:'Local' };
    window.calls = [];
    window.actions = [];
    window.listed = true;
    window.shared = true;
    window.resume = () => {
      for (const name of ['blur','focus','pageshow']) window.dispatchEvent(new Event(name));
    };
    navigator.canShare = () => true;
    navigator.share = async () => {
      window.resume();
      if (window.cancelled) throw new DOMException('Cancelled','AbortError');
    };
    createRoot(document.querySelector('main')).render(
      <MemoryRouter><CommunityPanel owner passport={owner} onProgress={value => window.snapshot=value} /></MemoryRouter>
    );
  ` },
  plugins: [{ name:'offline', setup(builder) {
    builder.onResolve({ filter: /(?:supabase\/client|\/metrics)\.js$|SocialPanel\.jsx$/ },
      ({path}) => ({ path, namespace:'mock' }));
    builder.onLoad({ filter:/.*/, namespace:'mock' }, () => ({contents:`
      export default function Disabled() { return null; }
      export function recordEvent(action) { window.actions.push(action); }
      export async function getSupabaseRuntime() { return {client:{
        from() { return this; }, select() { return this; }, eq() { return this; },
        maybeSingle() { return { data: { id:'one', owner_id:'local', slug:'local', updated_at:'first',
          status:'published', publication_consent:true, suspended_at:null } }; },
        rpc(name,args) {
          window.calls.push([name,args]);
          if (name === 'passport_progress_action') {
            if (args.p_action === 'hide') return new Promise(resolve => {
              window.hide = () => { window.shared = false; resolve({ data:{shared:false} }); };
            });
            return {data:{listed:true, shared:true, rank:'bronze', level:2, xp:100, position:3, platforms:2}};
          }
          if (name === 'discovery_preferences') return { data:{listed:window.listed} };
          if (name !== 'discover_players') throw Error(name);
          const result = {data:{indexable:true, slug:'local', platforms:2,
            progress:window.shared ? { shared:true, rank:'bronze' } : undefined }};
          if (window.delay) return new Promise(resolve => { window.reply = () => resolve(result); });
          if (window.fault) return {error:'unavailable'};
          return result;
        }
      }}; }
    ` }));
  }}],
  alias:{ '@':join(root,'src') }, define:{'process.env.NODE_ENV':'"production"'},
  loader:{'.webp':'dataurl','.css':'empty'}, jsx:'automatic', bundle:true, write:false,
});
const browser = await chromium.launch({channel:'chrome', headless:true});
try {
  const page = await browser.newPage({offline:true,serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(6500);
  await page.route('**/*', route => route.abort());
  await page.setContent('<main></main>');
  await page.addScriptTag({ content:outputFiles[0].text });
  const studio = page.locator('.gp-share');
  const image = studio.locator('img');
  const grant = page.locator('.tn-sharing input');
  const confirmation = studio.getByRole('checkbox',{name:/comfortable sharing/});
  const download = studio.locator('.gp-share-download');
  await studio.locator('summary').click();
  await image.waitFor();
  assert.match(await image.getAttribute('alt'),/bronze/);
  await confirmation.check();
  for (const cancel of [true,false]) {
    await page.evaluate(value => { window.cancelled = value; },cancel);
    await studio.getByRole('button',{name:'Share card'}).click();
    await studio.getByText(cancel ? 'Sharing canceled.' : 'Sent to your share menu.').waitFor();
    assert.ok(await download.isEnabled());
  }
  assert.deepEqual(await page.evaluate(() => window.actions),['editor_open','share']);
  assert.equal(await page.evaluate(() => window.calls.length),5);

  await page.evaluate(() => { window.shared = false; window.delay = true; window.resume(); });
  await page.waitForFunction(() => window.reply && window.snapshot === null);
  assert.ok(await studio.isHidden());
  assert.ok(await download.isDisabled());
  await page.evaluate(() => { window.delay=false; window.reply(); });
  await image.waitFor();
  assert.doesNotMatch(await image.getAttribute('alt'),/bronze/);
  assert.ok(!await grant.isChecked() && !await confirmation.isChecked());
  assert.ok(await download.isDisabled());
  await page.evaluate(() => { window.fault=true; window.resume(); });
  await page.getByRole('alert').waitFor();
  assert.equal(await studio.count(),0);
  await page.evaluate(() => { window.fault=false; window.shared=true; });
  await page.getByRole('button',{name:'Retry'}).click();
  await studio.locator('summary').click();
  await image.waitFor();
  assert.ok(await grant.isChecked());
  const calls = await page.evaluate(() => window.calls.length);
  await grant.click();
  await page.waitForFunction(() => !!window.hide);
  await page.evaluate(() => { window.listed=false; window.resume(); });
  await page.getByText('Checking sharing settings…').waitFor();
  assert.equal(await page.evaluate(() => window.calls.length),calls+1);
  await page.evaluate(() => window.hide());
  await image.waitFor();
  assert.ok(await grant.isDisabled());
  assert.equal(await studio.locator('option[value=position]').count(),0);
  assert.doesNotMatch(await image.getAttribute('alt'),/bronze/);
  await confirmation.check();
  assert.ok(await download.isEnabled());
  assert.deepEqual(await page.evaluate(() => window.calls.filter(([name]) => name==='passport_progress_action')
    .map(([,args])=>args.p_action)), ['sync','hide']);
  assert.deepEqual(errors,[]);
  console.log('PASS · owner sharing, native share and cancellation, withdrawal, pending changes, retry and link-only');
} finally {
  await browser.close();
}
