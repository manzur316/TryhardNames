// Run after npm run build. All requests are intercepted and served from dist.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectionBases } from '../src/utils/nameCatalog.js';
import { verifyLocales } from './locales.offline.mjs';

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
  // Exercise copy without touching the developer's system clipboard.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => { window.copiedName = text; window.lastCopyAt = Date.now(); } },
    });
  });
  page.on('pageerror', error => errors.push(error.message));
  // The clipboard guard applies across client-side language and tool switches.
  const readyToCopy = () => page.waitForFunction(() => Date.now() - (window.lastCopyAt || 0) >= 450);
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() !== 'GET' || url.origin !== origin) return route.abort();
    const file = resolve(dist, (url.pathname.slice(1) || 'index') + (request.isNavigationRequest() ? '.html' : ''));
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
  await page.getByRole('heading', { name: 'Sweaty Fortnite Names', level: 1 }).waitFor();
  assert.deepEqual(await cards.allTextContents(), collectionBases('fortnite/sweaty'));
  assert.equal(await similar.count(), 0);
  assert.equal(await refine('All').getAttribute('aria-pressed'), 'true');

  await page.locator('.tn-cluster-intro a[href="/fortnite/4-letter"]').click();
  await page.waitForURL(origin + '/fortnite/4-letter');
  await page.getByRole('heading', { name: '4 Letter Fortnite Names', level: 1 }).waitFor();
  for (const label of ['Another mix', 'Darker tone', 'OG tilt', 'Aesthetic lane', 'Ranked tone']) {
    await generate(label, /^[A-Za-z]{4}$/);
  }
  await visit('fortnite/3-letter');
  await generate('Adjacent styles', /^[A-Za-z]{3}$/);
  for (const keyword of ['duo', 'clan', 'symbols']) {
    const slug = 'fortnite/' + keyword;
    await page.goto(origin + '/' + slug);
    await page.locator('#root:not([data-prerendered]) .tn-format-grid').waitFor();
    const original = await cards.allTextContents();
    assert.equal(original.length, keyword === 'symbols' ? 22 : 44);
    for (const [width, height] of [[390,844],[768,1024],[1440,900]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.tn-collection-heading').evaluate(el => {
        el.scrollIntoView({ behavior: 'instant' });
        window.scrollBy({ top: -106, behavior: 'instant' });
      });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      if (out) await page.screenshot({ path: join(out, 'fortnite-' + keyword + '-' + width + '.png') });
    }
    const tools = page.locator('.tn-format-tools');
    await tools.getByRole('button', { name: 'Another mix' }).focus();
    await page.keyboard.press('Enter');
    assert.notDeepEqual(await cards.allTextContents(), original);
    if (keyword === 'symbols') {
      for (const [label, mark] of [['Star', '✦'], ['Dash', '-'], ['Dot', '.'], ['Plain', '']]) {
        await tools.getByRole('button', { name: new RegExp(label) }).click();
        assert.ok((await cards.allTextContents()).every(name => mark ? name.includes(mark) : /^[A-Za-z]+$/.test(name)));
      }
    }
    await tools.getByRole('button', { name: 'Reset' }).click();
    assert.deepEqual(await cards.allTextContents(), original);
    const index = keyword === 'symbols' ? 0 : 1;
    await page.locator('.tn-format-row .tn-cluster-copy').nth(index).click();
    assert.equal(await page.evaluate(() => window.copiedName), original[index]);
    const star = page.locator('.tn-format-row button[aria-pressed]').first();
    await star.click();
    assert.equal(await star.getAttribute('aria-pressed'), 'true');
    await star.click();
    assert.equal(await star.getAttribute('aria-pressed'), 'false');
  }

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
  for (const slug of ['roblox/rp', 'valorant/sweaty', 'cod/funny', 'general/best', 'minecraft/pvp']) {
    await visit(slug);
    assert.equal(await page.locator('#names .tn-style-link').count(), await cards.count());
    for (const [width, height] of [[390,844],[768,1024],[1440,900]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready);
      await cards.first().evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, slug);
      if (out) await page.screenshot({ path: join(out, slug.replace('/', '-') + '-' + width + '.png') });
    }
  }
  await page.getByRole('link', { name: 'Style PearlCut', exact: true }).click();
  await page.waitForURL(origin + '/stylish-text-generator');
  const input = page.locator('#text-input');
  assert.equal(await input.inputValue(), 'PearlCut');
  for (const [width, height] of [[390,844],[768,1024],[1440,900]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if (out) await page.screenshot({ path: join(out, 'text-' + width + '.png') });
  }
  const search = page.getByRole('textbox', { name: 'Filter styles' });
  for (const term of ['try hard name style', 'try hard stylish name']) {
    await search.fill(term);
    assert.match(await page.locator('#tool-library').innerText(), /20 styles/);
  }
  await search.fill('try hard fonts');
  assert.match(await page.locator('#tool-library').innerText(), /20 styles/);
  await search.fill('cursive');
  assert.match(await page.locator('#tool-library').innerText(), /4 styles/);
  await search.fill('gothic');
  assert.match(await page.locator('#tool-library').innerText(), /4 styles/);
  await page.locator('h1').click();
  await page.keyboard.press('Control+x');
  assert.equal(await input.inputValue(), 'PearlCut');
  await page.locator('.tn-tool-copy').first().click();
  assert.equal(await page.evaluate(() => window.copiedName), await page.locator('.tn-sample output').innerText());

  async function responsive(label, selector = 'h1') {
    const sizes = [[390,844],[768,1024],[1440,900]];
    if (label === 'br' || label === 'language-picker') sizes.unshift([320,740], [720,900], [1200,800]);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready);
      await page.locator(selector).first().evaluate(el => {
        window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - 140), behavior: 'instant' });
      });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, label);
      if (await page.locator('.tn-local-tabs').count()) {
        assert.ok(await page.locator('.tn-local-tabs').evaluate(el => el.scrollWidth <= el.clientWidth), label + ' tabs at ' + width);
      }
      if (['rivals', 'four', 'cs2'].includes(label)) {
        const copy = await page.locator('#names .tn-cluster-copy').first().boundingBox();
        assert.ok(copy.y + copy.height <= height, label + ' first copy button below fold at ' + width);
      }
      if (out) await page.screenshot({ path: join(out, label + '-' + width + '.png') });
    }
  }
  await page.goto(origin + '/');
  await page.locator('#root:not([data-prerendered]) .tn-output-name').waitFor();
  await responsive('home');
  await responsive('home-tools', '.ex-tools');
  async function reviewQuestions(label, selector) {
    const answers = page.locator(selector + ' details');
    await answers.first().locator('summary').press('Enter');
    await answers.first().locator('p').waitFor();
    await responsive(label + '-faq', label === 'home' ? '.tn-home-guide h2' : '.team-guide h2');
    await answers.first().locator('summary').press('Enter');
  }
  await reviewQuestions('home', '.tn-home-guide .tn-questions');
  await page.locator('.tn-filter-toggle').click();
  await page.getByRole('switch', { name: 'Symbols' }).click();
  for (const [length, size] of [['three', 3], ['four', 4]]) {
    await page.getByLabel('Base length').selectOption(length);
    await page.getByRole('button', { name: 'Generate 10' }).click();
    const names = await page.locator('#generator bdi').allTextContents();
    assert.equal(new Set(names).size, 10);
    assert.ok(names.every(name => name.length === size));
  }
  const homeName = await page.locator('.tn-output-name bdi').innerText();
  await page.locator('.tn-name-links a[href="/nickname-symbols"]').click();
  const tag = page.locator('#preview-tag');
  assert.equal(await tag.inputValue(), homeName);
  await visit('roblox/rivals');
  await responsive('rivals');
  await generate('Another mix');
  await visit('cs2/cool');
  await responsive('cs2');
  await page.locator('.tn-cluster-intro a[href="/cs2/3-letter"]').click();
  await page.waitForURL(origin + '/cs2/3-letter');
  await check(/^[a-z]{3}$/i);
  await visit('general/3-letter');
  await generate('Another mix', /^[a-z]{3}$/i);
  await page.locator('.tn-cluster-intro a[href="/general/4-letter"]').click();
  await page.waitForURL(origin + '/general/4-letter');
  await check(/^[a-z]{4}$/i);
  await responsive('four');
  await generate('Another mix', /^[a-z]{4}$/i);
  const base = await cards.first().innerText();
  await page.getByRole('link', { name: 'Add symbols to ' + base, exact: true }).press('Enter');
  await page.waitForURL(origin + '/nickname-symbols');
  assert.equal(await tag.inputValue(), base);
  const searchSymbols = page.getByRole('searchbox', { name: 'Search symbols' });
  const glyphs = page.getByRole('button', { name: /^Copy symbol / });
  await searchSymbols.fill('unknown-mark');
  assert.equal(await glyphs.count(), 0);
  await page.getByRole('button', { name: 'Show all symbols' }).click();
  assert.ok(await glyphs.count() > 20);
  for (const term of ['crowns', 'bracket', 'star']) {
    await searchSymbols.fill(term);
    assert.ok(await glyphs.count() > 1, term);
  }
  await responsive('symbols', '#tool-library');
  await searchSymbols.fill('★');
  assert.equal(await glyphs.count(), 1);
  await glyphs.press('Enter');
  assert.equal(await page.evaluate(() => window.copiedName), '★');
  await tag.fill('A$&B');
  assert.ok((await page.locator('.tn-sample output').innerText()).includes('A$&B'));
  await tag.fill(base);
  await page.locator('.tn-crosslinks a[href="/stylish-text-generator"]').click();
  assert.equal(await input.inputValue(), base);
  await page.locator('.tn-crosslinks a[href="/nickname-symbols"]').click();
  assert.equal(await tag.inputValue(), base);
  await page.goto(origin + '/fr');
  await page.locator('#root:not([data-prerendered]) .tn-output-name').waitFor();
  await responsive('home-fr', '.tn-languages');
  await page.getByRole('button', { name: 'Filtres', exact: true }).click();
  await page.getByLabel('Longueur').selectOption('three');
  await page.getByRole('button', { name: '10 pseudos' }).click();
  assert.equal(await page.locator('#generator bdi').count(), 10);
  await page.locator('.tn-local-tabs a[href="/fr/roblox-rivals"]').click();
  const languageButton = page.locator('.tn-languages summary');
  async function switchLanguage(lang) {
    await languageButton.click();
    await page.locator('.tn-languages a[lang="' + lang + '"]').click();
    await page.waitForFunction(lang => document.documentElement.lang === lang, lang);
    assert.equal(await page.locator('.tn-languages details[open]').count(), 0);
  }
  for (const [lang, path] of [['fr', '/fr/roblox-rivals'], ['de', '/de/roblox-rivals'], ['es', '/es/roblox-rivals'], ['pt-BR', '/pt-br/roblox-rivals'], ['en', '/roblox/rivals']]) {
    if (lang !== 'fr') await switchLanguage(lang);
    await page.waitForURL(origin + path);
    await page.waitForFunction(({ lang, path }) => document.documentElement.lang === lang &&
      document.querySelector('link[rel="canonical"]')?.href === 'https://www.tryhardnames.com' + path, { lang, path });
    assert.equal(await page.locator('link[rel="canonical"]').count(), 1);
    assert.equal(await page.locator('link[hreflang]').count(), 10);
    if (lang === 'en') break;
    await responsive('rivals-' + lang, '.tn-languages');
    assert.equal(await page.locator('#tn-filters select').first().inputValue(), 'roblox');
    const first = page.locator('.tn-local-guide li').first();
    await readyToCopy();
    await first.locator('.tn-copy').click();
    assert.equal(await page.evaluate(() => window.copiedName), await first.locator('bdi').innerText());
    const save = first.locator('.tn-save');
    await save.click();
    await first.locator('.tn-save[aria-pressed="true"]').waitFor();
    await save.click();
    await first.locator('.tn-save[aria-pressed="false"]').waitFor();
  }
  await switchLanguage('pt-BR');
  await page.locator('.tn-local-tabs a[href="/pt-br"]').click();
  await page.getByRole('heading', { name: 'Gerador de nicks para jogos' }).waitFor();
  await responsive('br', '.tn-languages');
  for (const game of ['roblox', 'free-fire']) {
    await page.locator('.tn-local-tabs a[href="/pt-br/' + game + '"]').click();
    await page.getByRole('button', { name: 'Filtros', exact: true }).click();
    assert.equal(await page.locator('#tn-filters select').first().inputValue(), game);
    assert.equal(await page.locator('link[hreflang]').count(), 10);
    await page.getByLabel('Tamanho da base').selectOption('four');
    await page.getByRole('button', { name: 'Gerar 10' }).click();
    const names = await page.locator('#generator bdi').allTextContents();
    assert.equal(new Set(names).size, 10);
    assert.ok(names.every(name => name.length === 4));
    if (game === 'free-fire') await responsive('br-ff', '.tn-languages');
  }
  await page.locator('.tn-local-tabs a[href="/pt-br/letras-estilizadas"]').click();
  await input.fill('Brasa');
  await responsive('br-letras', '.tn-languages');
  assert.ok(await page.locator('.tn-result-card[title^="Copiar "]').count() > 0);
  await page.locator('.tn-sample .tn-tool-copy').click();
  assert.equal(await page.evaluate(() => window.copiedName), await page.locator('.tn-sample output').innerText());
  await page.locator('.tn-crosslinks a[href="/pt-br/simbolos"]').click();
  assert.equal(await tag.inputValue(), 'Brasa');
  await responsive('br-simbolos', '.tn-languages');
  assert.ok(await page.locator('.tn-result-card[title^="Copiar "]').count() > 0);
  await page.getByRole('searchbox', { name: 'Buscar símbolos' }).fill('estrela');
  const stars = page.getByRole('button', { name: /^Copiar símbolo ★/ });
  await readyToCopy();
  await stars.first().press('Enter');
  assert.equal(await page.evaluate(() => window.copiedName), '★');
  await page.locator('.tn-local-tabs a[href="/pt-br/roblox-rivals"]').click();
  await switchLanguage('es');
  for (const game of ['fortnite', 'valorant']) {
    await page.locator('.tn-local-tabs a[href="/es/' + game + '"]').click();
    await page.getByRole('button', { name: 'Filtros', exact: true }).click();
    assert.equal(await page.locator('#tn-filters select').first().inputValue(), game);
    await page.getByLabel('Longitud').selectOption('four');
    await page.getByRole('button', { name: '10 nombres' }).click();
    const names = await page.locator('#generator bdi').allTextContents();
    assert.equal(new Set(names).size, 10);
    assert.ok(names.every(name => name.length === 4));
  }
  await verifyLocales(page, { responsive, switchLanguage, readyToCopy });
  await page.locator('.tn-local-footer a[href="/about"]').click();
  await page.waitForFunction(() => document.documentElement.lang === 'en' && !document.querySelector('link[hreflang]'));
  for (const mode of ['duo', 'clan']) {
    await page.goto(origin + '/' + mode + '-name-generator');
    const stage = page.locator('#root:not([data-prerendered]) .team-stage');
    await stage.waitFor();
    await responsive(mode, '.tn-team');
    await reviewQuestions(mode, '.team-guide .tn-questions');
    const labels = () => stage.locator('bdi').allTextContents();
    const before = await labels();
    await page.locator('.team-generate').press('Enter');
    assert.notDeepEqual(await labels(), before);
    await page.getByRole('combobox', { name: 'Game', exact: true }).selectOption('fortnite');
    await page.getByRole('combobox', { name: 'Style', exact: true }).selectOption('cute');
    if (mode === 'duo') {
      await page.getByRole('combobox', { name: 'Match', exact: true }).selectOption('start');
      await page.getByRole('combobox', { name: 'Length', exact: true }).selectOption('short');
      const [a, b] = await labels();
      assert.equal(a.slice(0, 3), b.slice(0, 3));
      assert.ok(a !== b && Math.max(a.length, b.length) <= 8);
    } else {
      const word = page.getByLabel('First word (optional)');
      await word.fill('bad!');
      assert.ok(await page.locator('.team-generate').isDisabled());
      await word.fill('WWWWWWWWWW');
      await page.getByLabel('Tag length').selectOption('4');
      await responsive('clan-long', '.tn-team');
      assert.ok((await labels())[0].startsWith('WWWWWWWWWW '));
      assert.equal((await labels())[1].length, 4);
      await word.fill('Ember');
    }
    const [a, b] = await labels();
    await stage.locator('.team-icon').first().click();
    assert.equal(await page.evaluate(() => window.copiedName), a);
    await page.locator('.team-copy').click();
    assert.equal(await page.evaluate(() => window.copiedName), mode === 'duo' ? a + '\n' + b : '[' + b + '] ' + a);
    const save = stage.locator('.tn-save').first();
    await save.click();
    assert.equal(await save.getAttribute('aria-pressed'), 'true');
    await save.click();
    assert.equal(await save.getAttribute('aria-pressed'), 'false');
    await page.getByRole('button', { name: 'Toggle dark mode' }).click();
    await responsive(mode + '-alternate', '.tn-team');
    await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  }
  for (const [path, group, expected] of [
    ['roblox-names/aesthetic', 'Matching Roblox usernames', 'MintPlaza'],
    ['nickname-symbols', 'Quick copy symbols and pairs', '★'],
    ['stylish-text-generator', 'Copy a tryhard name', null],
  ]) {
    await page.goto(origin + '/' + path);
    const section = page.locator('#root:not([data-prerendered])').getByRole('group', { name: group });
    await section.waitFor();
    await responsive(path.replace('/', '-'), '[aria-label="' + group + '"]');
    const first = section.getByRole('button').first();
    assert.ok(await section.getByRole('button').evaluateAll(buttons =>
      buttons.every(button => button.scrollWidth <= button.clientWidth && button.scrollHeight <= button.clientHeight)
    ), path + ' clipped action');
    const value = expected || (await first.textContent()).trim();
    await first.click();
    assert.equal(await page.evaluate(() => window.copiedName), value);
  }
  assert.deepEqual(errors, []);
  console.log('Collection generation, filters, route isolation, Korean draw and responsive widths passed.');
} finally {
  await browser.close();
}
