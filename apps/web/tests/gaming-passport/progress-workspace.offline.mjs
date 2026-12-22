// Exercise the actual editor, save flow and progress panel together. The only
// pending calls in this offline tab are promises resolved below by the test.
import assert from 'node:assert/strict';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const built = process.argv.includes('--built-css');
const assets = resolve(root, built ? 'dist' : 'public');
const out = process.argv[3] === '--built-css' ? null : process.argv[3];
if (out) await mkdir(out, { recursive: true });
const font = await readFile(new URL('../../../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2', import.meta.url));
const { outputFiles } = await build({
  stdin: { resolveDir: root, loader: 'jsx', contents: `
    import { createRoot } from 'react-dom/client';
    import { MemoryRouter } from 'react-router-dom';
    import Passport from './src/pages/GamingPassportPage.jsx';
    import PublicProfile from './src/gaming-passport/components/PublicPassportProfile.jsx';
    import Community from './src/community/CommunityPanel.jsx';
    const root = createRoot(document.querySelector('main'));
    window.requests = [];
    window.login = id => {
      const user = { id };
      window.auth = { user, session:{ user }, isConfigured:true, isLoading:false };
      window.row = { id:'draft-' + id, owner_id:id, alias:'Offline', status:'draft', updated_at:'first' };
      root.render(<MemoryRouter initialEntries={['/gaming-passport']}><Passport /></MemoryRouter>);
    };
    window.preview = progress => {
      const passport = { slug:'offline', alias:'Offline', games:[] };
      root.render(<MemoryRouter initialEntries={['/id/offline']}><div className="gp-public">
        <PublicProfile passport={passport} progress={progress}
          community={<Community passport={passport} progress={progress}/>}/>
      </div></MemoryRouter>);
    };
    window.login('a');
  ` },
  plugins: [{ name:'offline', setup(builder) {
    builder.onResolve({ filter: /(?:useAuth|supabase\/client|\/metrics)\.js$|(?:Persistent\w+Connections|SocialPanel|SavedOsuConnections|PassportVisibilityControls)\.jsx$/ },
      ({ path }) => ({ path, namespace:'mock' }));
    builder.onLoad({ filter: /.*/, namespace:'mock' }, () => ({ contents: `
      export default function Disabled() { return null; }
      export function recordEvent() {}
      export function useAuth() { return window.auth; }
      export async function getSupabaseRuntime() {
        return { client: {
          from() { return this; }, select() { return this; }, eq() { return this; },
          update(values) { window.row = { ...window.row, ...values, updated_at:'saved' }; return this; },
          maybeSingle() { return { data:window.row }; },
          rpc(name,args) {
            if (name !== 'passport_progress_action' || args.p_action !== 'sync') throw Error(name);
            return new Promise(reply => window.requests.push({ id:args.p_id, reply }));
          },
        } };
      }
    ` }));
  } }],
  alias: { '@': join(root,'src') }, define: { 'import.meta.env':'{"DEV":false,"SSR":false}', 'process.env.NODE_ENV':'"production"' },
  loader: { '.webp':'dataurl', '.woff2':'dataurl' }, external:['/passport/*'],
  jsx:'automatic', bundle:true, write:false, outdir:'unused',
});

const bronze = {
  level:2, xp:100, rank:'bronze', minXp:100, nextXp:250, nextRank:'silver',
  season:{id:'2026-12', xp:0, endsAt:'2027-01-01T00:00:00Z'},
  missions:[{key:'complete',period:'once',xp:25,done:true},{key:'check_in',period:'day',xp:10,done:false}],
};
const gold = { level:6, xp:500, rank:'gold' };
// With --built-css, use only the output styles, including the Tailwind reset.
async function styles() {
  if (!built) return outputFiles.find(f => f.path.endsWith('.css')).text;
  const files = (await readdir(join(assets,'assets'))).filter(name => name.endsWith('.css'));
  const chunks = await Promise.all(files.sort((a,b) => Number(b.startsWith('index-'))-Number(a.startsWith('index-')))
    .map(name => readFile(join(assets,'assets',name),'utf8')));
  const css = chunks.join('\n');
  for (const selector of ['.tn-community{','.pp-progress{','.gp-workspace{','.gp-profile-presentation']) {
    assert.ok(css.includes(selector), 'Built styles missing ' + selector);
  }
  return css;
}
const css = await styles();
const browser = await chromium.launch({ channel:'chrome', headless:true });
try {
  for (const [width,height] of [[390,844],[320,640],[768,1024],[1440,900]]) {
    const reduce = width === 320 || width === 768;
    const page = await browser.newPage({ offline:true, serviceWorkers:'block', viewport:{width,height},
      reducedMotion:reduce ? 'reduce' : 'no-preference' });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const path = resolve(assets, '.' + url.pathname);
      if (url.origin !== 'https://offline.invalid' || !path.startsWith(assets+sep)) return route.abort();
      return route.fulfill({ path });
    });
    await page.setContent('<!doctype html><html class="dark"><base href="https://offline.invalid/"><style>' +
      '@font-face{font-family:"DM Sans";font-weight:100 900;src:url(data:font/woff2;base64,' + font.toString('base64') + ')}' +
      (built ? '' : '*{margin:0;padding:0;box-sizing:border-box;border:0 solid}body{background:#030611}' +
      'button,input,textarea{font:inherit;background:none;color:inherit}img{max-width:100%}') + '</style><main></main>');
    await page.addStyleTag({ content:css });
    await page.addScriptTag({ content:outputFiles.find(f => f.path.endsWith('.js')).text });
    const answer = async (index, data, id = 'a') => {
      await page.waitForFunction(i => !!window.requests[i],index);
      assert.equal(await page.evaluate(i => window.requests[i].id,index), 'draft-' + id);
      await page.evaluate(([i,data]) => window.requests[i].reply({ data }),[index,data]);
    };
    const panel = page.locator('.pp-progress');
    const award = panel.locator('.pp-notice strong');
    const refresh = () => page.evaluate(() => window.dispatchEvent(new Event('passport-discovery-saved')));
    await answer(0, {level:1, xp:75, rank:'rookie'});
    await panel.getByText('75 Passport XP').waitFor();
    assert.equal(await award.count(),0);
    await page.locator('#gp-bio').fill('First bio');
    await page.locator('.gp-toolbar').getByRole('button',{name:'Save Passport'}).press('Enter');
    await page.getByText('Loading your progress…').waitFor();
    assert.equal(await panel.count(),0);
    assert.equal(await page.evaluate(() => window.row.bio_short),'First bio');
    await answer(1,bronze);
    await award.waitFor();
    assert.equal(await award.textContent(),'Level up! Level 2');
    assert.equal(await award.evaluate(el => getComputedStyle(el).animationName),reduce ? 'none' : 'passport-level-up');
    if (!reduce) {
      assert.equal(await award.evaluate(el => getComputedStyle(el).animationDuration),'0.48s');
      await award.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
    }
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await award.evaluate(el => getComputedStyle(el).opacity),'1');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width);
    const panels = [];
    const measure = async label => {
      const region = page.locator('.tn-community');
      await region.evaluate(el => el.scrollIntoView());
      if (out) await page.screenshot({path:join(out,label+'-'+width+'.png')});
      const size = await panel.boundingBox();
      const area = await region.boundingBox();
      panels.push({label, panel:size.width, region:area.width, fits:await panel.evaluate(el => el.scrollWidth <= el.clientWidth)});
    };
    await measure('level');
    const noticeHeight = (await award.boundingBox()).height;

    // Failed sync: no old preview, no duplicate award after recovery.
    await refresh();
    await answer(2,null);
    await page.getByText('Could not confirm your progress.',{exact:false}).waitFor();
    assert.equal(await panel.count(),0);
    await page.getByRole('button',{name:'Retry'}).click();
    await answer(3,bronze);
    await panel.getByText('100 Passport XP').waitFor();
    assert.equal(await award.count(),0);

    // An in-flight response from another owner cannot supply a baseline,
    // replace the new progress or announce a level to the current account.
    await refresh();
    await page.waitForFunction(() => window.requests.length === 5);
    await page.evaluate(() => window.login('b'));
    await answer(5,gold,'b');
    await panel.getByText('500 Passport XP').waitFor();
    await answer(4,{level:10,xp:900,rank:'platinum'});
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await panel.getByText('500 Passport XP').count(),1);
    assert.equal(await award.count(),0);
    await page.evaluate(data => window.preview({...data,shared:true}),bronze);
    await page.locator('.gp-public .pp-progress').waitFor({state:'attached'});
    await measure('public');
    console.log(width,panels);
    for (const item of panels) {
      assert.equal(item.panel,item.region,item.label);
      assert.ok(item.panel >= width - 96);
      assert.ok(item.fits);
    }
    assert.ok(noticeHeight < 40);
    assert.equal(await page.locator('.pp-missions,.pp-notice').count(),0);
    await page.evaluate(data => window.preview({...data,shared:false}),bronze);
    await panel.waitFor({state:'detached'});
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('PASS · save, level, retry, owner change and stale response at',width);
  }
} finally { await browser.close(); }
