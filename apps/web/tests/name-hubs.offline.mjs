// After the build. All requests are served from dist, clipboard is mocked.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hubPicks } from '../src/utils/hubPicks.js';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const out = process.argv[3];
if (out) await mkdir(out, { recursive: true });
const dist = fileURLToPath(new URL('../dist', import.meta.url));
const origin = 'https://offline.invalid';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ serviceWorkers: 'block', offline: true, reducedMotion: 'reduce' });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const request = route.request(), url = new URL(request.url());
    const file = resolve(dist, url.pathname.slice(1) + (request.isNavigationRequest() ? '.html' : ''));
    if (request.method() !== 'GET' || url.origin !== origin || !file.startsWith(dist + sep)) return route.abort();
    return route.fulfill({ path: file }).catch(() => route.abort());
  });
  await page.addInitScript(() => {
    document.execCommand = () => false;
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async value => {
      if (!window.allowCopy) throw Error('denied');
      window.copied = value;
    } } });
  });
  const head = page.locator('#root:not([data-prerendered]) .tn-lane-output strong');
  const read = () => page.locator('.tn-lane-output strong, .th-name-card-title').allTextContents();
  const generate = page.getByRole('button', { name: 'Generate again' });
  const visit = async slug => {
    const response = await page.goto(origin + '/' + slug);
    const html = await response.text();
    const title = html.match(/class="tn-lane-output"[^>]*><strong[^>]*>([^<]*)</)?.[1];
    assert.ok(title);
    const cards = [...html.matchAll(/class="[^"]*th-name-card-title[^"]*"[^>]*>([^<]*)</g)].map(m => m[1]);
    assert.equal(cards.length, 25);
    assert.equal(new Set([title, ...cards]).size, 26);
    assert.deepEqual(cards.slice(-14), hubPicks[slug]);
    await head.waitFor();
    await page.evaluate(() => document.fonts.ready);
  };
  const check = async slug => {
    const names = await read();
    assert.equal(new Set(names.map(n => n.toLowerCase())).size, 26);
    assert.deepEqual(names.slice(12), hubPicks[slug]);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), true, slug);
    assert.equal(await page.getByRole('heading', { name: /^Trending / }).count(), 0);
    return names;
  };
  for (const [width, height] of [[390,844], [320,740], [768,1024], [1440,900]]) {
    await page.setViewportSize({width, height});
    for (const slug of Object.keys(hubPicks)) {
      await visit(slug);
      const before = await check(slug);
      if (out && slug === 'roblox-names') await page.screenshot({ path: join(out, 'roblox-' + width + '.png') });
      await generate.click();
      const after = await check(slug);
      assert.ok(after.slice(0,12).every(n => !before.includes(n)));
    }
  }
  await visit('roblox-names');
  const name = await head.textContent();
  const copy = page.locator('.tn-lane-hero button[aria-live]');
  const all = page.locator('.tn-lane-controls button[aria-live]');
  await copy.click();
  assert.equal(await copy.textContent(), 'Retry');
  await page.waitForTimeout(700);
  await all.click();
  assert.equal(await all.textContent(), 'Retry');
  await page.evaluate(() => { window.allowCopy = true; });
  await page.waitForTimeout(700);
  await copy.click();
  assert.equal(await page.evaluate(() => window.copied), name);
  await page.waitForTimeout(700);
  await all.click();
  assert.equal(await page.evaluate(() => window.copied), (await read()).slice(0,12).join('\n'));
  await generate.click();
  assert.equal(await copy.textContent(), 'Copy');
  assert.equal(await all.textContent(), 'Copy All');
  const slug = 'roblox-names/cool';
  await page.locator('.tn-lane-intro a[href="/' + slug + '"]').click();
  await page.waitForURL(origin + '/' + slug);
  await page.getByRole('heading', { name: 'Cool Roblox Names', level: 1, exact: true }).waitFor();
  await check(slug);
  const star = page.locator('.th-feature-trending-panel button[aria-pressed]').first();
  await star.focus();
  await page.keyboard.press('Enter');
  assert.equal(await star.getAttribute('aria-pressed'), 'true');
  await page.reload();
  await head.waitFor();
  await page.locator('.th-feature-trending-panel button[aria-pressed="true"]').waitFor();
  await star.click();
  assert.equal(await star.getAttribute('aria-pressed'), 'false');
  assert.deepEqual(errors, []);
  console.log('PASS · 10 hubs × 4 widths, HTML, fresh batches, clipboard refusal and retry, guest save and reload');
} finally { await browser.close(); }
