// Exercise the real editor and router in an offline tab, with no server or credentials.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const out = process.argv[3];
if (out) await mkdir(out, { recursive: true });
const font = await readFile(new URL('../../../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2', import.meta.url));
const { outputFiles } = await build({
  stdin: { resolveDir: root, loader: 'jsx', contents: `
    import React from 'react';
    import { createRoot } from 'react-dom/client';
    import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
    import Workspace from './src/gaming-passport/components/PassportWorkspace.jsx';
    function App() {
      const [user, setUser] = React.useState(null);
      window.auth = { user, isConfigured: true, session: { user }, isLoading: false };
      window.change = id => setUser(id ? {id} : null);
      window.route = useLocation();
      window.go = useNavigate();
      return <Workspace />;
    }
    createRoot(document.querySelector('main')).render(<MemoryRouter initialEntries={['/gaming-passport']}><App /></MemoryRouter>);
  ` },
  plugins: [{ name: 'offline', setup(builder) {
    builder.onResolve({ filter: /(?:useAuth|supabase\/client)\.js$|(?:Persistent\w+Connections|SavedOsuConnections|PublishedPassportPreview|PassportVisibilityControls)\.jsx$/ },
      ({ path }) => ({ path, namespace: 'mock' }));
    builder.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({ contents: `
      export default function Disabled() { return null }
      export function useAuth() { return window.auth; }
      export async function getSupabaseRuntime() {
        const client = {
          from() {return client}, select() {return client}, eq() {return client},
          maybeSingle() { return { data: {id:'test', alias:'Saved alias', status:'published'} }; }
        };
        return {client};
      }
    ` }));
  } }],
  alias: { '@': join(root,'src') }, define: { 'import.meta.env.DEV': 'false', 'process.env.NODE_ENV': '"production"' },
  bundle: true, write: false, outdir: 'unused',
});

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ offline: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const failures = [];
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => failures.push(e.message));
  page.on('request', r => failures.push(r.url()));
  await page.setContent(`<!doctype html><style>
    @font-face{font-family:"DM Sans";font-weight:100 900;src:url(data:font/woff2;base64,${font.toString('base64')}) format("woff2")}
    *{margin:0;padding:0;border:0 solid;box-sizing:border-box}
    button,input,textarea{font:inherit;background:none;color:inherit}
    img{max-width:100%}
  </style><main class="dark"></main>`);
  for (const f of outputFiles) {
    if (f.path.endsWith('.css')) await page.addStyleTag({ content: f.text });
    else await page.addScriptTag({ content: f.text });
  }
  const field = page.locator('#gp-alias');
  const offer = page.getByRole('group', { name: 'Suggested alias' });
  const apply = offer.getByRole('button', { name: 'Use this alias' });
  const dismiss = offer.getByRole('button', { name: 'Dismiss' });
  let visit = 0;
  const suggest = async (value, hash = '') => {
    await page.evaluate(([suggestedAlias, hash, visit]) => window.go('/gaming-passport' + hash, { state: { suggestedAlias, visit } }), [value, hash, ++visit]);
    await page.waitForFunction(v => window.route.state?.visit === v && !('suggestedAlias' in window.route.state), visit);
    assert.equal(await page.evaluate(() => window.route.pathname + window.route.search + window.route.hash), '/gaming-passport' + hash);
  };
  await field.waitFor();
  for (const [width, height] of [[390,844],[320,640],[768,1024],[1440,900]]) {
    const alias = width === 320 ? 'W'.repeat(64) : '✨VenomFatal✨';
    await page.setViewportSize({ width, height });
    await page.evaluate(light => {
      document.querySelector('main').classList.toggle('dark', !light);
      window.scrollTo(0,0);
    }, width === 768);
    await suggest(alias);
    await offer.waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await field.inputValue(), '');
    assert.equal(await offer.locator('bdi').textContent(), alias);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal(await offer.evaluate(el => el.scrollWidth > el.clientWidth), false);
    assert.ok((await dismiss.boundingBox()).height >= 44);
    assert.equal((await apply.boundingBox()).y, (await dismiss.boundingBox()).y);
    await apply.focus();
    if (out) await page.screenshot({ path:join(out,'alias-'+width+'.png') });
    await page.keyboard.press('Enter');
    await page.locator('#gp-alias:focus').waitFor();
    assert.equal(await field.inputValue(), alias);
    await page.locator('.gp-save-status[data-dirty=true]').waitFor();
    await page.getByRole('button', { name:'Discard changes' }).click();
    assert.equal(await field.inputValue(), '');
    assert.equal(await offer.count(), 0);
  }
  for (const invalid of ['', null, 5, 'W'.repeat(65), 'x\ny', 'x\u202ey']) {
    await suggest(invalid);
    assert.equal(await offer.count(), 0);
  }
  await page.evaluate(() => window.change('first'));
  await page.waitForFunction(() => document.querySelector('#gp-alias')?.value === 'Saved alias');
  await suggest('⚔️Knight⚔️');
  await dismiss.press('Enter');
  assert.equal(await field.inputValue(), 'Saved alias');
  assert.equal(await offer.count(), 0);
  await suggest('Aster');
  await offer.waitFor();
  await page.evaluate(() => window.change('second'));
  await offer.waitFor({state:'detached'});
  await page.waitForFunction(() => document.querySelector('#gp-alias')?.value === 'Saved alias');
  assert.equal(await offer.count(), 0);
  await suggest('ツNova', '#gp-alias');
  await page.locator('.gp-inspector .gp-alias-offer').waitFor();
  await apply.click();
  await page.locator('#gp-alias:focus').waitFor();
  assert.equal(await field.inputValue(), 'ツNova');
  await page.locator('.gp-save-status[data-dirty=true]').waitFor();
  assert.deepEqual(failures, []);
  console.log('PASS · alias suggestions · guest, owner, switch, dismissal, invalid input and 4 viewports');
} finally {
  await browser.close();
}
