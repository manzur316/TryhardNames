// Exercise real published-preview refreshes, with in-memory RPCs and no account.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../src/', import.meta.url));
const { outputFiles } = await build({
  stdin: { resolveDir: root, loader: 'jsx', contents: `
    import {createRoot} from 'react-dom/client';
    import Preview from './gaming-passport/components/PublishedPassportPreview.jsx';
    // Passing a stale editor value must never be enough to display a rank.
    createRoot(document.querySelector('main')).render(<Preview slug="emberlane" progress={{shared:true,rank:'gold'}}/>);
  ` },
  alias: {'@':root}, bundle:true, write:false, jsx:'automatic', define:{'process.env.NODE_ENV':'"production"'},
  plugins: [{name:'offline',setup(builder) {
    builder.onResolve({filter:/supabase\/client\.js$|PublicPassportProfile\.jsx$/}, args=>({path:args.path,namespace:'offline'}));
    builder.onLoad({filter:/.*/, namespace:'offline'}, args=>({resolveDir:root,loader:'jsx',contents:args.path.endsWith('.jsx')
      ? `export default function Public({passport,progress}) {
           return <output>{passport.slug + '/' + (progress?.rank || 'private')}</output>;
         }`
      : `export const getSupabaseRuntime = async () => ({client:{rpc:window.lookup}});`}));
  }}],
});
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  const page = await browser.newPage({ offline:true, serviceWorkers:'block' });
  page.setDefaultTimeout(5000);
  await page.setContent('<main></main>');
  await page.evaluate(() => {
    window.profile = {schemaVersion:2, slug:'emberlane', alias:'Ember', games:[], scene:{}};
    window.calls = [];
    window.visibility = {data:{indexable:false}};
    window.lookup = async (name, params) => {
      if (name === 'get_public_gaming_passport_projection' && params.public_slug === 'emberlane') return {data:window.profile};
      if (name !== 'discover_players' || params.mode !== 'profile' || params.term !== 'emberlane') throw Error('Unexpected lookup');
      window.calls.push(name);
      return window.visibility;
    };
    window.resume = () => {
      for (const event of ['blur','focus','pageshow']) window.dispatchEvent(new Event(event));
    };
  });
  await page.addScriptTag({content:outputFiles[0].text});
  const shown = rank => page.getByText('emberlane/' + rank, {exact:true}).waitFor();
  await shown('private');
  await page.evaluate(() => {
    window.visibility = {data:{indexable:false,progress:{shared:true,rank:'bronze'}}};
    window.resume();
  });
  await shown('bronze');
  await page.evaluate(() => {
    window.visibility = new Promise(resolve => { window.delayed = resolve; });
    window.resume();
  });
  await page.getByText('Loading public profile...').waitFor();
  await page.evaluate(() => {
    window.visibility = {data:{indexable:true,slug:'emberlane',progress:{shared:false,rank:'silver'}}};
    window.resume();
  });
  await shown('private');
  await page.evaluate(() => window.delayed({data:{indexable:true,slug:'emberlane',progress:{shared:true,rank:'gold'}}}));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await shown('private');
  await page.evaluate(() => { window.profile=null; window.resume(); });
  await page.getByText('This profile is not currently public.').waitFor();
  assert.equal(await page.locator('output').count(),0);
  assert.equal(await page.evaluate(() => window.calls.length),5);
  console.log('PASS · public preview rechecks sharing on return, ignores stale owner and RPC data, handles withdrawal');
} finally { await browser.close(); }
