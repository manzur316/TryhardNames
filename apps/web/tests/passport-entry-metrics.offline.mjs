// Run after building the site. Reuse dist markup, styles and assets. Bundle the
// client in memory so that even a local build without Supabase config exercises
// the actual SDK. No files are changed and no requests can leave the browser.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const origin = 'https://offline.invalid';
const html = await readFile(join(dist, 'index.html'), 'utf8');
const entry = html.match(/<script type="module"[^>]* src="([^"]+)"/)?.[1];
assert.ok(entry, 'Build the web app first');
const { outputFiles } = await build({
  entryPoints: [join(root, 'src/main.jsx')],
  alias: { '@': join(root, 'src') },
  loader: { '.css': 'empty', '.webp': 'dataurl', '.js': 'jsx' },
  define: {
    'process.env.NODE_ENV': '"production"',
    'import.meta.env': JSON.stringify({
      DEV: false, PROD: true, SSR: false,
      VITE_SUPABASE_URL: origin, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_offline',
    }),
  },
  format: 'esm', jsx: 'automatic', bundle: true, write: false,
});

const browser = await chromium.launch({ channel: 'chrome', headless: true });
async function exercise(privacy) {
  const page = await browser.newPage({
    offline: true, serviceWorkers: 'block', reducedMotion: 'reduce',
    viewport: { width: 390, height: 500 },
  });
  page.setDefaultTimeout(5500);
  const requests = [];
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(mode => {
    Object.defineProperties(navigator, {
      doNotTrack: { value: mode === 'DNT' ? '1' : '0' },
      globalPrivacyControl: { value: mode === 'GPC' },
      clipboard: { value: { writeText: async () => {} } }, // Never touch the system clipboard.
    });
  }, privacy);
  await page.route('**/*', route => {
    const request = route.request();
    const { origin: host, pathname, search } = new URL(request.url());
    if (host !== origin) return route.abort();
    if (pathname === '/rest/v1/rpc/passport_event') {
      requests.push([request.method(), search, request.postDataJSON()]);
      return route.fulfill({ status: 204 });
    }
    if (pathname === '/rest/v1/rpc/home_name_picks') return route.fulfill({ json: [] });
    if (pathname === '/rest/v1/rpc/discover_players') return route.fulfill({ json: { players: [], total: 0 } });
    if (request.method() !== 'GET') return route.abort();
    if (pathname === '/') return route.fulfill({ body: html, contentType: 'text/html' });
    if (pathname === entry) return route.fulfill({ body: outputFiles[0].text, contentType: 'application/javascript' });
    if (pathname === '/sync') return route.fulfill({ status: 204 });
    const path = resolve(dist, pathname.slice(1));
    if (!path.startsWith(dist + sep)) return route.abort();
    return route.fulfill({ path }).catch(() => route.abort());
  });

  const expected = [];
  async function check(...events) {
    // Drain queued RPCs before checking the full payload, including absence of
    // query strings, names, account IDs or repeated calls.
    await page.evaluate(async () => { await fetch('/sync'); });
    if (!privacy) expected.push(...events.map(event_name => ['POST', '', { event_name }]));
    assert.deepEqual(requests, expected, privacy || 'Anonymous entry events');
    assert.deepEqual(errors, []);
  }

  const home = page.locator('.tn-header .tn-brand');
  const open = page.locator('.tn-pass-open');
  const offer = page.locator('.gp-alias-offer');
  const alias = page.locator('#gp-alias');
  const now = Date.UTC(2026, 11, 23, 12); // Keep this sequence clear of the UTC cut-off.
  await page.clock.install({ time: now });
  await page.clock.pauseAt(now + 10000);
  await page.goto(origin);
  await page.locator('#root:not([data-prerendered]) .tn-pass-open').waitFor();
  await page.evaluate(() => document.fonts.ready);
  // A native observer establishes that the browser delivered the new geometry.
  const reveal = fraction => page.locator('.tn-pass-actions').evaluate((el, portion) => {
    const rect = el.getBoundingClientRect();
    scrollBy({ top: rect.top + rect.height * portion - innerHeight, behavior: 'instant' });
    return new Promise(resolve => {
      const observer = new IntersectionObserver(([entry]) => {
        observer.disconnect();
        resolve(entry.intersectionRatio);
      });
      observer.observe(el);
    });
  }, fraction);
  const below = await reveal(0.35);
  assert.ok(below > 0 && below < 0.5);
  await page.clock.runFor(1000);
  await check();
  // An interruption before the deadline resets the full dwell interval.
  assert.ok(await reveal(0.8) > 0.5);
  await page.clock.runFor(600);
  assert.ok(await reveal(0.3) < 0.5);
  await page.clock.runFor(200);
  await check();
  assert.ok(await reveal(0.8) > 0.5);
  await page.clock.runFor(749);
  await check();
  await page.clock.runFor(1);
  await check('home_passport_seen');

  const generated = page.locator('.tn-pass-identity bdi');
  const previous = await generated.textContent();
  await page.getByRole('button', { name: 'Generate again' }).click();
  const current = await generated.textContent();
  assert.notEqual(current, previous);
  await reveal(1);
  await page.clock.runFor(1000);
  await check('home_generate_start');
  const copy = page.locator('#generator .tn-copy').first();
  const save = page.locator('#generator .tn-save').first();
  await copy.click();
  await check('home_copy_after_generate');
  await copy.click(); // Immediate repeat is rejected by the clipboard helper.
  await check();
  await save.click();
  await check('home_save_after_copy');
  await save.click(); // Removing a favorite is not a save.
  await check();
  await open.click();
  await offer.waitFor();
  assert.equal(page.url(), origin + '/gaming-passport');
  assert.equal(await offer.locator('bdi').textContent(), current);
  await check('home_passport_after_save');
  if (privacy) assert.equal(await page.evaluate(() => sessionStorage.getItem('tn-generator-progress')), null);
  await offer.getByRole('button', { name: 'Dismiss' }).click();
  await check();

  await home.click();
  // Back restores the original history entry, not a new banner activation.
  await page.goBack();
  await alias.waitFor();
  assert.equal(await offer.count(), 0);
  await check();
  await home.click();
  await page.locator('.tn-passport-tab').click();
  await alias.waitFor();
  assert.equal(await offer.count(), 0);
  await check('nav_passport_open');

  // Both links can be activated before 750 ms. A quick click counts a view,
  // and any timer left behind would produce a second event after navigation.
  await home.click();
  await page.locator('.tn-pass-browse').click();
  await page.waitForURL(origin + '/players');
  await page.clock.runFor(1000);
  await check('home_passport_seen', 'home_players_open');

  await home.click();
  const next = await generated.textContent();
  await open.click();
  await offer.waitFor();
  await check('home_passport_seen', 'home_passport_open');
  await offer.getByRole('button', { name: 'Use this alias' }).click();
  await page.clock.runFor(1000);
  assert.equal(await alias.inputValue(), next);
  await check('home_alias_used');
  await page.close();
}
try {
  for (const mode of ['', 'DNT', 'GPC']) await exercise(mode);
  console.log('PASS · Passport metrics · visibility, generator steps, navigation, alias, DNT and GPC');
} finally { await browser.close(); }
