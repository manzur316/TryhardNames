// Run against dist after building with ADSENSE_ENABLED=true or with it unset.
// All requests are intercepted, including those to the production hostname.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SITE_ORIGIN } from '../src/seo/constants.js';
import { COLLECTION_SLOT } from '../src/config/adsPhase1.js';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const enabled = process.argv.includes('--enabled');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ serviceWorkers: 'block', reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  let scripts = 0;
  let fail = false;
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'pagead2.googlesyndication.com') {
      scripts++;
      if (fail) return route.abort();
      return route.fulfill({ contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' },
        body: `window.adsbygoogle = { push() {
          window.requests = (window.requests || 0) + 1;
          document.querySelector('ins.adsbygoogle').dataset.adStatus = 'filled';
        } };` });
    }
    if (url.origin !== SITE_ORIGIN) return route.abort();
    const file = route.request().isNavigationRequest() ? '_app.html' : url.pathname.slice(1);
    const path = fileURLToPath(new URL('../dist/' + file, import.meta.url));
    return existsSync(path) ? route.fulfill({ path }) : route.abort();
  });

  const ad = page.locator('.tn-collection-ad');
  const open = async path => {
    await page.goto(SITE_ORIGIN + path);
    await page.locator('main h1').first().waitFor();
  };
  for (const [width, height, path] of [[390,844,'/roblox-names'], [768,1024,'/free-fire-tryhard-names'],
    [1440,900,'/valorant/sweaty'], [320,700,'/gamer-names/pro']]) {
    await page.setViewportSize({ width, height });
    const before = scripts;
    await open(path);
    assert.equal(scripts, before);
    if (enabled) {
      await ad.scrollIntoViewIfNeeded();
      await ad.locator('ins[data-ad-status="filled"]').waitFor();
      assert.equal(await ad.locator('ins').getAttribute('data-ad-slot'), COLLECTION_SLOT);
      const box = await ad.locator('ins').boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= width && box.height === (width < 768 ? 100 : 90));
      assert.equal(await page.evaluate(() => window.requests), 1);
      assert.equal(scripts, before + 1);
      if (process.env.AD_QA_DIR) await page.screenshot({path: process.env.AD_QA_DIR + '/ad-' + width + '.png'});
      await ad.locator('ins').evaluate(el => { el.dataset.adStatus = 'unfilled'; });
      await ad.waitFor({ state: 'hidden' });
    } else {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      assert.equal(await ad.count(), 0);
    }
    console.log(width, path, 'OK');
  }
  if (enabled) {
    const before = scripts;
    await page.locator('main a[href="/gamer-names/cool"]').first().click();
    await page.waitForURL('**/gamer-names/cool');
    await ad.scrollIntoViewIfNeeded();
    await ad.locator('ins[data-ad-status="filled"]').waitFor();
    assert.equal(await page.evaluate(() => window.requests), 2);
    assert.equal(scripts, before);
    await page.locator('footer a[href="/gaming-passport"]').first().click();
    await page.waitForURL('**/gaming-passport');
    await page.locator('main h1').first().waitFor();
    assert.equal(await page.locator('#tn-adsense, .tn-collection-ad').count(), 0);
    assert.equal(await page.evaluate(() => typeof window.adsbygoogle), 'undefined');
    fail = true;
    await open('/gamer-names');
    await ad.scrollIntoViewIfNeeded();
    await ad.waitFor({state: 'detached'});
  } else assert.equal(scripts, 0);
  assert.deepEqual(errors, []);
  console.log('Passed', {enabled, scripts});
} finally {
  await browser.close();
}
