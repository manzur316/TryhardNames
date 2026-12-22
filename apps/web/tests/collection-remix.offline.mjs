// Run after npm run build. All requests are intercepted and served from dist.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectionBases } from '../src/utils/nameCatalog.js';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const out = process.argv[3];
if (out) await mkdir(out, { recursive: true });
const dist = fileURLToPath(new URL('../dist', import.meta.url));
const origin = 'https://offline.invalid';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ serviceWorkers: 'block', reducedMotion: 'reduce', offline: true });
  page.setDefaultTimeout(5500);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() !== 'GET' || url.origin !== origin) return route.abort();
    const file = resolve(dist, url.pathname.slice(1) + (request.isNavigationRequest() ? '.html' : ''));
    if (!file.startsWith(dist + sep)) return route.abort();
    return route.fulfill({ path: file }).catch(() => route.abort());
  });
  const cards = page.locator('#names .th-name-card-title');
  const extras = page.locator('.tn-cluster p[title]');
  const similar = page.locator('section[aria-label="Similar reads"] span[title]');
  const refine = name => page.locator('#name-filters').getByRole('button', { name, exact: true });
  const visit = async slug => {
    await page.goto(origin + '/' + slug);
    await page.locator('#root:not([data-prerendered]) #names').waitFor();
    if (!slug.endsWith('/korean')) assert.deepEqual(await cards.allTextContents(), collectionBases(slug));
  };
  async function check(pattern = /^[A-Za-z]{3,12}$/) {
    const list = await cards.allTextContents();
    const extra = await extras.allTextContents();
    const all = [...list, ...extra, ...await similar.allTextContents()];
    assert.equal(list.length, 16);
    assert.equal(extra.length, 6);
    assert.equal(new Set(all.map(name => name.toLowerCase())).size, all.length);
    assert.ok(all.every(name => pattern.test(name) && !/^(.+)\1$/i.test(name)), all.join(' '));
    return list;
  }
  async function generate(label, pattern) {
    const previous = new Set((await cards.allTextContents()).map(name => name.toLowerCase()));
    await refine(label).click();
    const current = await check(pattern);
    assert.ok(current.every(name => !previous.has(name.toLowerCase())), label);
  }

  await visit('valorant/sweaty');
  await check();
  assert.doesNotMatch(await page.locator('body').innerText(), /players copied names today/i);
  for (const [width, height] of [[390,844],[768,1024],[1440,900]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#names').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if (out) await page.screenshot({ path: join(out, 'collection-' + width + '.png') });
    await extras.first().evaluate(el => {
      el.closest('section').scrollIntoView({ behavior: 'instant' });
      window.scrollBy({ top: -106, behavior: 'instant' });
    });
    if (out) await page.screenshot({ path: join(out, 'extras-' + width + '.png') });
  }

  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  await refine('Another mix').focus();
  await page.keyboard.press('Enter');
  assert.notDeepEqual(await check(), collectionBases('valorant/sweaty'));
  for (const label of ['Adjacent styles', 'Cleaner read', 'Ranked tone',
    'OG tilt', 'Stream-friendly', 'Esports-clean', 'Darker tone', 'Aesthetic lane']) {
    await generate(label);
  }
  await generate('Shorter tag', /^[A-Za-z]{3,6}$/);
  await refine('Medium').click();
  await cards.first().waitFor();
  await check(/^[A-Za-z]{7,12}$/);
  await generate('Another mix', /^[A-Za-z]{7,12}$/);
  const before = await extras.allTextContents();
  await page.getByRole('button', { name: 'Reroll ' + before[0], exact: true }).click();
  const after = await extras.allTextContents();
  assert.notEqual(after[0], before[0]);
  assert.deepEqual(after.slice(1), before.slice(1));
  await page.getByRole('button', { name: 'Favorite ' + after[0], exact: true }).click();
  await page.getByRole('button', { name: 'Unfavorite ' + after[0], exact: true }).click();
  await page.locator('#names').getByRole('button', { name: 'Similar reads' }).first().click();
  assert.equal(await similar.count(), 8);
  await check(/^[A-Za-z]{7,12}$/);

  // React Router reuses a component instance on navigation between collections.
  await page.locator('.tn-cluster a[href="/fortnite/sweaty"]').first().click();
  await page.waitForURL(origin + '/fortnite/sweaty');
  assert.deepEqual(await cards.allTextContents(), collectionBases('fortnite/sweaty'));
  assert.equal(await similar.count(), 0);
  assert.equal(await refine('All').getAttribute('aria-pressed'), 'true');

  await visit('cs2/3-letter');
  assert.equal(await refine('Medium').count(), 0);
  await generate('Another mix', /^[A-Za-z]{3}$/);
  await visit('league-of-legends/one-word');
  await refine('Medium').click();
  await generate('Adjacent styles', /^[A-Za-z][a-z]{6,11}$/);
  await visit('gta-rp/realistic');
  await generate('Shorter tag', /^[A-Za-z]{3,6}$/);
  await visit('league-of-legends/korean');
  assert.equal(await refine('Another mix').count(), 0);
  await refine('New draw').click();
  assert.ok(await cards.count() > 0);
  assert.deepEqual(errors, []);
  console.log('Collection generation, filters, route isolation, Korean draw and responsive widths passed.');
} finally {
  await browser.close();
}
