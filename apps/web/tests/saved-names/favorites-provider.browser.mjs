// Run directly with a path to playwright-core. All components and storage
// live in an offline tab. The SDK adapters have no network implementation.
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../src/', import.meta.url));
const { outputFiles } = await build({
  stdin: {
    loader: 'jsx', resolveDir: root,
    contents: `
      import React, {useContext, useLayoutEffect} from 'react';
      import {createRoot} from 'react-dom/client';
      import {flushSync} from 'react-dom';
      import {FavoritesContext, FavoritesProvider} from './contexts/FavoritesContext.jsx';
      const root = createRoot(document.body.appendChild(document.createElement('main')));
      function Reader() {
        const state = useContext(FavoritesContext);
        useLayoutEffect(() => { window.favorites = state; });
        return null;
      }
      window.signIn = (id, isLoading = false) => {
        window.auth = {isLoading, session: id ? {user: {id}} : null};
        flushSync(() => root.render(<FavoritesProvider><Reader/></FavoritesProvider>));
      };
    `,
  },
  alias: { '@': root }, define: { 'process.env.NODE_ENV': '"production"' },
  bundle: true, write: false,
  plugins: [{ name: 'offline', setup(api) {
    api.onResolve({ filter: /^@\/(?:lib\/pocketbaseClient|core\/hooks\/useAuth|lib\/supabase\/client)\.js$/ },
      () => ({ path: 'adapters', namespace: 'mock' }));
    api.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({ contents: `
      export default {};
      export const useAuth = () => window.auth;
      export const getSupabaseRuntime = async () => ({client: window.account});
    ` }));
  } }],
});
const browser = await chromium.launch({ channel: 'chrome', headless: true });
after(() => browser.close());

async function setup(t) {
  const page = await browser.newPage({ offline: true, serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  page.setDefaultTimeout(3000);
  await page.evaluate(() => {
    function storage() {
      const values = new Map();
      return {
        getItem: key => values.get(key) ?? null,
        setItem(key, value) {
          if (this.block) throw new Error('quota exceeded');
          values.set(key, value);
        },
        removeItem: key => values.delete(key),
      };
    }
    Object.defineProperties(window, { localStorage: {value: storage()}, sessionStorage: {value: storage()} });
    window.rows = [];
    window.primary = 'tryhardnames:favorites:v1';
    window.names = () => favorites.favorites.map(row => row.name);
    window.deferInsert = () => { window.delayed = new Promise(resolve => { window.release = resolve; }); };
    window.account = { from(table) {
      if (table !== 'account_saved_names') throw new Error('wrong table');
      const filters = {};
      let payload;
      return {
        select() { return this; },
        eq(column, value) { filters[column] = value; return this; },
        order() { return {data: [...rows]}; }, // Deliberately return all owners.
        insert(value) { payload = value; return this; },
        async maybeSingle() {
          if (window.delayed) await delayed;
          if (window.rejectSave) return {error: new Error('unavailable')};
          const data = { ...payload, id: 'row-' + payload.name };
          rows.push(data);
          return {data};
        },
        delete() { return this; },
        then(resolve) {
          if (window.rejectRemove === true || (filters.id && window.rejectRemove === filters.id)) return resolve({error: new Error('unavailable')});
          window.rows = rows.filter(row => !Object.entries(filters).every(([k, v]) => row[k] === v));
          resolve({error: null});
        },
      };
    } };
  });
  await page.addScriptTag({content: outputFiles[0].text});
  const run = async fn => {
    const result = await page.evaluate(fn);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    return result;
  };
  return run;
}

test('guest changes survive a quota failure in this tab, warn, then persist on recovery', async t => {
  const run = await setup(t);
  await run(() => { signIn(); localStorage.block = true; });
  assert.equal(await run(() => favorites.addFavorite('Nova')), true);
  assert.equal(await run(() => favorites.addFavorite(' nova ')), false);
  await run(() => favorites.refreshFavorites());
  assert.deepEqual(await run(() => names()), ['Nova']);
  assert.ok(await run(() => favorites.syncError));
  await run(() => { localStorage.block = false; return favorites.addFavorite('Moss'); });
  assert.deepEqual(await run(() => JSON.parse(localStorage.getItem(primary))), ['Moss', 'Nova']);
  assert.equal(await run(() => favorites.syncError), '');
});

test('guest formats merge without duplicates and cannot resurrect removed names', async t => {
  const run = await setup(t);
  await run(() => {
    localStorage.setItem(primary, JSON.stringify(['Nova']));
    localStorage.setItem('tryhard_favorites', JSON.stringify([{name: 'nova'}, {name: 'Moss'}]));
    signIn();
  });
  assert.deepEqual(await run(() => names()), ['Nova', 'Moss']);
  assert.equal(await run(() => favorites.removeFavorite('NOVA')), true);
  await run(() => favorites.refreshFavorites());
  assert.deepEqual(await run(() => names()), ['Moss']);
  assert.deepEqual(await run(() => JSON.parse(localStorage.getItem('tryhard_favorites')).map(row => row.name)), ['Moss']);
});

test('guest names, private accounts and late responses stay isolated during owner changes', async t => {
  const run = await setup(t);
  await run(() => signIn());
  await run(() => favorites.addFavorite('Guest'));
  await run(() => signIn('A'));
  assert.deepEqual(await run(() => names()), []);
  await run(() => { deferInsert(); window.first = favorites.addFavorite('Private'); });
  await run(() => signIn('B'));
  assert.equal(await run(() => { release(); return first; }), false);
  assert.deepEqual(await run(() => names()), []);
  await run(() => favorites.refreshFavorites());
  assert.deepEqual(await run(() => names()), []);
  await run(() => signIn());
  assert.deepEqual(await run(() => names()), ['Guest']);
  await run(() => signIn('A'));
  assert.deepEqual(await run(() => names()), ['Private']);
  assert.deepEqual(await run(() => JSON.parse(localStorage.getItem(primary))), ['Guest']);
});

test('removing a still-saving name cannot resurrect it on the next load', async t => {
  const run = await setup(t);
  await run(() => signIn('A'));
  await run(() => { deferInsert(); window.first = favorites.addFavorite('Nova'); });
  await run(() => { window.second = favorites.removeFavorite('Nova'); });
  await run(async () => { release(); await Promise.all([first, second]); await favorites.refreshFavorites(); });
  assert.deepEqual(await run(() => names()), []);
  assert.deepEqual(await run(() => rows), []);
});

test('a rejected account removal keeps the original favorite available for retry', async t => {
  const run = await setup(t);
  await run(() => signIn('A'));
  await run(() => favorites.addFavorite('Nova'));
  assert.equal(await run(() => { window.rejectRemove = true; return favorites.removeFavorite('Nova'); }), false);
  assert.ok(await run(() => favorites.syncError));
  assert.deepEqual(await run(() => names()), ['Nova']);
  assert.equal(await run(() => { window.rejectRemove = false; return favorites.removeFavorite('Nova'); }), true);
  assert.equal(await run(() => favorites.removeFavorite('Nova')), false);
  assert.equal(await run(() => favorites.syncError), '');
  assert.deepEqual(await run(() => rows), []);
});

test('clearing multiple favorites restores only those whose removal failed', async t => {
  const run = await setup(t);
  await run(() => signIn('A'));
  await run(() => Promise.all(['Nova', 'Moss'].map(name => favorites.addFavorite(name))));
  assert.equal(await run(() => { window.rejectRemove = 'row-Moss'; return favorites.clearFavorites(); }), false);
  assert.deepEqual(await run(() => names()), ['Moss']);
  assert.deepEqual(await run(() => rows.map(row => row.name)), ['Moss']);
});

test('a refresh started while saving waits for the in-flight write', async t => {
  const run = await setup(t);
  await run(() => signIn('A'));
  await run(() => { deferInsert(); window.first = favorites.addFavorite('Nova'); });
  await run(() => { window.second = favorites.refreshFavorites(); });
  await run(() => { release(); return Promise.all([first, second]); });
  assert.deepEqual(await run(() => names()), ['Nova']);
  assert.equal(await run(() => favorites.storageMode), 'account');
});

test('failed sync and unavailable session storage keep pending names only in this account view', async t => {
  const run = await setup(t);
  await run(() => signIn('A'));
  await run(() => { sessionStorage.block = true; window.rejectSave = true; return favorites.addFavorite('Offline'); });
  assert.ok(await run(() => favorites.syncError));
  await run(() => favorites.refreshFavorites());
  assert.deepEqual(await run(() => names()), ['Offline']);
  assert.equal(await run(() => localStorage.getItem(primary)), null);
  await run(() => signIn('B'));
  assert.deepEqual(await run(() => names()), []);
});
