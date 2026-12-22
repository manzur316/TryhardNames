// Run on the compiled client without a server, a user session or a connection.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { outputFit } from '../src/components/identity/generatorModel.js';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const out = process.argv[3];
if (out) await mkdir(out, { recursive: true });
const dist = fileURLToPath(new URL('../dist', import.meta.url));
const origin = 'https://offline.invalid';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ serviceWorkers: 'block', offline: true, reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    const path = resolve(dist, url.pathname === '/' ? 'index.html' : url.pathname.slice(1));
    if (req.method() !== 'GET' || url.origin !== origin || !path.startsWith(dist + sep)) return route.abort();
    return route.fulfill({ path }).catch(() => route.abort());
  });
  const output = page.locator('.tn-output-name');
  const toggle = page.locator('.tn-filter-toggle');
  const game = page.getByRole('combobox', {name: 'Game'});
  const style = page.getByRole('combobox', {name: 'Style'});
  const length = page.getByRole('combobox', {name: 'Base length'});
  const symbols = page.getByRole('switch', {name: 'Symbols'});
  const numbers = page.getByRole('switch', {name: 'Numbers'});
  const batch = page.locator('.tn-output-name, .tn-more bdi');
  const firstNames = new Set();
  for (const [width, height] of [[390,844], [320,740], [768,1024], [1440,900]]) {
    await page.setViewportSize({width,height});
    await page.goto(origin + '/');
    await page.locator('#root:not([data-prerendered]) .tn-output-name').waitFor();
    await page.evaluate(() => document.fonts.ready);
    firstNames.add(await output.textContent());
    for (const letters of ['ARC', 'WWW', 'MoonlightFox89']) {
      const fit = outputFit(letters, true);
      const fits = await output.evaluate((el, { letters, fit }) => {
        const copy = el.cloneNode(true);
        copy.querySelector('bdi').textContent = letters;
        copy.querySelectorAll('span').forEach(mark => { mark.textContent = '⚡'; });
        copy.style.setProperty('--tn-fit', fit);
        const parent = el.parentElement;
        el.replaceWith(copy);
        const line = copy.querySelector('bdi');
        const ok = copy.clientHeight <= parseFloat(getComputedStyle(line).lineHeight) + 1 &&
          line.scrollWidth <= line.clientWidth + 1 && copy.offsetWidth <= parent.clientWidth &&
          (innerWidth !== 320 || document.querySelector('.tn-pass-actions').getBoundingClientRect().bottom <= innerHeight);
        const failure = ok ? null : [line.scrollWidth, line.clientWidth, copy.clientHeight,
          getComputedStyle(line).lineHeight, document.querySelector('.tn-pass-actions').getBoundingClientRect().bottom];
        copy.replaceWith(el);
        return failure;
      }, { letters, fit });
      assert.equal(fits, null, letters + ' at ' + width);
    }
    await toggle.focus();
    await page.keyboard.press('Enter');
    await game.waitFor();
    await page.keyboard.press('Tab'); // Save is next to Filters in the caption.
    assert.ok(await page.locator('.tn-caption .tn-save').evaluate(el => el === document.activeElement));
    await page.keyboard.press('Tab');
    assert.deepEqual(await game.evaluate(el => [el === document.activeElement, document.activeElement.tagName, getComputedStyle(el).outlineStyle]), [true, 'SELECT', 'solid']);
    await game.selectOption('valorant');
    await style.selectOption('competitive');
    await length.selectOption('long');
    assert.ok(await symbols.isDisabled());
    assert.match(await output.textContent(), /^[A-Za-z]{9,12}$/);
    assert.equal(await page.locator('.tn-pass-identity bdi').textContent(), await output.textContent());
    const geometry = () => page.evaluate(() => {
      const elements = document.querySelectorAll('#generator select,#generator button,.tn-output-name,.tn-output-name bdi');
      return Array.from(elements).filter(el => el.offsetWidth && (
        el.getBoundingClientRect().right > innerWidth || el.getBoundingClientRect().left < 0 ||
        (!el.matches('.tn-output-name') && el.scrollWidth > el.clientWidth + 2) ||
        el.getBoundingClientRect().height < (el.matches('select,button') ? 44 : 0)
      )).map(el => [el.tagName, el.className]);
    });
    assert.deepEqual(await geometry(), [], 'controls at ' + width);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if (out) await page.screenshot({ path: join(out,'filters-' + width + '.png') });
    await numbers.click();
    await page.getByRole('button', {name:'Generate 10'}).click();
    const ten = await batch.allTextContents();
    assert.equal(new Set(ten.map(n => n.slice(0,-2).toLowerCase())).size, 10);
    assert.ok(ten.every(n => /^[A-Za-z]{9,12}\d\d$/.test(n)));
    assert.deepEqual(await geometry(), [], 'batch at ' + width);
    await length.selectOption('short');
    assert.ok((await batch.allTextContents()).every(n => /^[A-Za-z]{3,5}\d\d$/.test(n)));
    await game.selectOption('league-of-legends');
    await style.selectOption('japanese');
    await length.selectOption('medium');
    assert.ok((await batch.allTextContents()).every(n => /^[A-Za-z]{6,8}\d\d$/.test(n)));
    await page.getByRole('button', {name:'Reset filters'}).click();
    assert.equal(await game.inputValue(), '');
    assert.equal(await style.inputValue(), '');
    assert.equal(await length.inputValue(), '');
    assert.equal(await symbols.getAttribute('aria-checked'), 'true');
    await symbols.click();
    await numbers.click();
    assert.ok((await batch.allTextContents()).every(n => /^[A-Za-z]{3,12}$/.test(n)));
    await toggle.click();
    assert.equal(await game.isVisible(), false);
    if (width === 390) {
      await page.getByRole('button',{name:'Toggle dark mode'}).click();
      await toggle.click();
      await style.selectOption('fantasy');
      await page.evaluate(() => scrollTo({top:0,behavior:'instant'}));
      if (out) await page.screenshot({ path: join(out,'filters-light-390.png') });
      await page.getByRole('button',{name:'Toggle dark mode'}).click();
    }
  }
  assert.ok(firstNames.size > 1);
  assert.deepEqual(errors, []);
  console.log('PASS · home filters, keyboard, batch and Passport preview · 320, 390, 768, 1440');
} finally {
  await browser.close();
}
