import assert from 'node:assert/strict';
import { localizedPath } from '../src/seo/locales.js';
import { generatorLabels } from '../src/components/identity/generatorLabels.js';
import { toolLabels } from '../src/features/toolLabels.js';

// Uses the same intercepted browser, offline build and mock clipboard as collection-remix.
export async function verifyLocales(page, { responsive, switchLanguage, readyToCopy }) {
  const menu = page.locator('.tn-languages summary');
  await menu.press('Enter');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.tn-languages a:focus').count(), 1);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.tn-languages summary:focus').count(), 1);
  assert.equal(await page.locator('.tn-languages details[open]').count(), 0);
  const star = { es: 'estrella', de: 'Stern', fr: 'étoile', it: 'stella', tr: 'yıldız', id: 'bintang', pl: 'gwiazda' };
  const names = { es: 'Peña', de: 'König', fr: 'Étoile', it: 'Città', tr: 'Şimşek', id: 'Bintang', pl: 'Łuk' };
  const gothic = { es: 'letras góticas', de: 'gotische Schrift', fr: 'polices gothiques', it: 'lettere gotiche', tr: 'GOTİK', id: 'font gotik', pl: 'czcionka gotycka' };
  const keys = ['home', 'roblox-rivals', 'fortnite', 'valorant', 'free-fire', 'roblox', 'stylish', 'symbols'];
  for (const [lang, word] of Object.entries(star)) {
    const t = generatorLabels[lang];
    if (lang !== 'es') await switchLanguage(lang);
    for (const key of keys) {
      const path = localizedPath(lang, key);
      const link = page.locator('.tn-local-tabs a[href="' + path + '"]');
      if (key !== 'symbols') await link.click();
      await page.waitForFunction(({ lang, path }) => document.documentElement.lang === lang &&
        location.pathname === path && document.querySelector('link[rel=canonical]')?.href === 'https://www.tryhardnames.com' + path,
      { lang, path });
      assert.equal(await link.getAttribute('aria-current'), 'page', path);
      assert.equal(await page.locator('link[hreflang]').count(), 10, path);
      assert.equal(await page.locator('.tn-languages a').count(), 9, path);
      if (key === 'stylish') {
        await page.locator('#text-input').fill(names[lang]);
        await page.locator('#tool-library input').fill(gothic[lang]);
        await page.locator('.tn-tools [role="region"] .tn-result-card').first().waitFor();
        assert.equal(await page.locator('.tn-tools [role="region"] .tn-result-card').count(), 4, path);
        const copy = page.locator('.tn-sample .tn-tool-copy');
        assert.equal((await copy.innerText()).trim(), toolLabels[lang].copy, path);
        await readyToCopy();
        await copy.click();
        assert.equal(await page.evaluate(() => window.copiedName), await page.locator('.tn-sample output').innerText());
      } else if (key === 'symbols') {
        assert.equal(await page.locator('#preview-tag').inputValue(), names[lang], path);
        await page.locator('#tool-library input[type=search]').fill(word);
        const glyph = page.locator('#tool-library button[aria-label*="★,"]');
        assert.ok(await glyph.count() > 0, path + ' ' + word);
        await readyToCopy();
        await glyph.first().press('Enter');
        assert.equal(await page.evaluate(() => window.copiedName), '★', path);
      } else {
        await page.getByRole('button', { name: t.filters, exact: true }).click();
        const game = key === 'home' ? '' : key === 'roblox-rivals' ? 'roblox' : key;
        assert.equal(await page.locator('#tn-filters select').first().inputValue(), game, path);
        await page.getByRole('button', { name: t.batch, exact: true }).click();
        assert.equal(await page.locator('#generator bdi').count(), 10, path);
      }
      const label = lang + '-' + key;
      if (key === 'home' && lang === 'id') {
        await menu.click();
        await responsive('language-picker', '.tn-languages');
        await page.locator('.tn-languages').click({ position: { x: 3, y: 3 } });
        assert.equal(await page.locator('.tn-languages details[open]').count(), 0);
      }
      if (['home', 'stylish', 'symbols'].includes(key)) {
        await responsive(label, '.tn-languages');
      } else {
        await page.setViewportSize({ width: 390, height: 844 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390, path);
      }
      if (key === 'stylish') {
        await page.locator('.tn-crosslinks a[href="' + localizedPath(lang, 'symbols') + '"]').click();
      }
    }
  }
}
