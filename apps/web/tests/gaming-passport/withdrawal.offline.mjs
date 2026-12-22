// The production controls and data adapter run with an in-memory RPC and no network.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import postcss from 'postcss';
import tailwind from 'tailwindcss';
import animate from 'tailwindcss-animate';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const out = process.argv[3];
if (out) await mkdir(out, { recursive: true });
const font = await readFile(new URL('../../../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2', import.meta.url));
const { css } = await postcss([tailwind({
  content: ['dialog', 'alert-dialog', 'button'].map(name => join(root, 'src/components/ui', name + '.jsx').replaceAll('\\', '/')),
  plugins: [animate],
})]).process('@tailwind base; @tailwind utilities;', { from: undefined });
const { outputFiles } = await build({
  stdin: { resolveDir: root, loader: 'jsx', contents: `
    import React from 'react';
    import { createRoot } from 'react-dom/client';
    import Controls from './src/gaming-passport/components/PassportVisibilityControls.jsx';
    import { mapPassportRow } from './src/gaming-passport/data/passportRepository.js';
    import './src/gaming-passport/passport.css';
    const root = createRoot(document.querySelector('main'));
    window.calls = [];
    window.initial = { id:'one', owner_id:'owner', status:'published', publication_consent:true, slug:'player', updated_at:'now' };
    function Editor({ id }) {
      const [passport, setPassport] = React.useState(mapPassportRow({...window.initial, id}));
      return <Controls passport={passport} session={{user:{id:'owner'}}} dirty onPassportChange={setPassport}/>;
    }
    window.openEditor = id => root.render(<Editor key={id} id={id}/>);
    window.openEditor('one');
  ` },
  plugins: [{ name: 'offline', setup(builder) {
    builder.onResolve({ filter: /^@\/lib\/supabase\/client\.js$/ }, () => ({ path: 'stub', namespace: 'rpc' }));
    builder.onLoad({ filter: /.*/, namespace: 'rpc' }, () => ({ contents: `
      export async function getSupabaseRuntime() {
        return { client: { rpc(name,args) {
          if (name === 'discovery_preferences' && Object.keys(args).length === 1) return {error:{}};
          return new Promise(resolve => window.calls.push({name, args, resolve}));
        } } };
      }
    ` }));
  } }],
  alias: { '@': join(root, 'src') }, define: { 'process.env.NODE_ENV': '"production"' },
  bundle: true, write: false, outdir: 'unused',
});

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ offline: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const failures = [];
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => failures.push(e.message));
  await page.route('https://passport.invalid/', route => route.fulfill({
    contentType: 'text/html', body: '<!doctype html><main class="dark"></main>',
  }));
  await page.goto('https://passport.invalid/');
  page.on('request', r => failures.push(r.url()));
  await page.addStyleTag({ content: css + `
    @font-face{font-family:"DM Sans";font-weight:100 900;src:url(data:font/woff2;base64,${font.toString('base64')}) format("woff2")}
    body{background:#080a14;color:white}
  ` });
  for (const file of outputFiles) {
    if (file.path.endsWith('.css')) await page.addStyleTag({ content: file.text });
    else await page.addScriptTag({ content: file.text });
  }

  const button = name => page.getByRole('button', { name, exact: true });
  const trigger = button('Make private');
  const keep = button('Keep public');
  const confirm = button('Yes, make private');
  const dialog = page.getByRole('alertdialog', { name: 'Make your Passport private?' });
  const focused = target => target.evaluate(el => el === document.activeElement);
  const calls = () => page.evaluate(() => window.calls.map(({args}) => args.p_action));
  const answer = (i, response) => page.evaluate(([index, status]) => {
    const {args, resolve} = window.calls[index];
    if (status === 'error') return resolve({ error: {} });
    const passport = { ...window.initial, id: args.p_passport, status, publication_consent: status === 'published' };
    resolve({data: {passport, accounts: []}});
  }, [i, response]);
  async function checkOpen() {
    await trigger.click();
    await dialog.waitFor();
    await page.waitForFunction(() => document.activeElement.textContent === 'Keep public');
    assert(await focused(keep));
  }
  async function checkCancel() {
    await dialog.waitFor({state:'detached'});
    await page.waitForFunction(() => document.activeElement.textContent === 'Make private');
    assert(await focused(trigger));
  }
  async function checkRequest(index, id) {
    await page.waitForFunction(i => window.calls.length > i, index);
    assert.deepEqual(await page.evaluate(i => {
      const { name, args } = window.calls[i];
      return { name, args };
    }, index), { name:'manage_passport_publication', args:{
      p_passport:id, p_action:'unpublish', p_accounts:[], p_slug:null, p_consent:false, p_expected_updated_at:null,
    } });
  }
  async function checkSuccess() {
    await dialog.waitFor({state:'detached'});
    const notice = page.getByText(/Your Passport is private/);
    await notice.waitFor();
    await page.waitForFunction(() => document.activeElement.textContent.startsWith('Your Passport is private'));
    assert(await focused(notice));
    assert.equal(await trigger.count(), 0);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.activeElement.textContent === 'Make public');
  }

  await button('Public profile').click();
  await page.waitForFunction(() => window.calls.length === 1);
  await answer(0, 'published');
  await page.getByText('Could not load discovery settings.', {exact:false}).waitFor();
  const consent = page.getByRole('checkbox', {name:/I agree to publish/});
  await consent.check();
  for (const [width, height] of [[320,640], [390,844], [768,1024], [1440,900]]) {
    await page.setViewportSize({width, height});
    await checkOpen();
    await page.evaluate(() => document.fonts.ready);
    assert.match(await dialog.innerText(), /permanently deletes.*rank history.*followers.*challenges/);
    assert(await dialog.evaluate(el => el.scrollWidth === el.clientWidth));
    for (const action of [keep, confirm]) {
      const box = await action.boundingBox();
      assert(box.height >= 44 && box.y >= 0 && box.y + box.height <= height);
    }
    if (out) await page.screenshot({path:join(out, width + '.png')});
    if (width === 320) await page.keyboard.press('Escape');
    else if (width === 390) await page.keyboard.press('Enter');
    else await keep.click();
    await checkCancel();
    assert(await consent.isChecked());
  }
  assert.deepEqual(await calls(), ['inspect']);

  await checkOpen();
  await confirm.click();
  await checkRequest(1, 'one');
  await page.keyboard.press('Escape');
  assert(await keep.isDisabled());
  assert(await button('Making private…').isDisabled());
  await answer(1, 'error');
  await checkCancel();
  await page.getByText(/Could not update publication/).waitFor();
  assert.deepEqual(await calls(), ['inspect', 'unpublish']);
  await checkOpen();
  await confirm.click();
  await checkRequest(2, 'one');
  await answer(2, 'unpublished');
  await checkSuccess();

  // Neither a failed inspection nor a late response may block or undo withdrawal.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => window.openEditor('two'));
  await button('Public profile').click();
  await page.waitForFunction(() => window.calls.length === 4);
  await answer(3, 'error');
  await page.getByText(/Could not update publication/).waitFor();
  await checkOpen();
  await keep.click();
  await checkCancel();
  await button('Retry').click();
  await page.waitForFunction(() => window.calls.length === 5);
  await checkOpen();
  await confirm.click();
  await checkRequest(5, 'two');
  await answer(5, 'unpublished');
  await answer(4, 'published');
  await checkSuccess();
  assert.deepEqual(await calls(), ['inspect', 'unpublish', 'unpublish', 'inspect', 'inspect', 'unpublish']);
  assert.deepEqual(failures, []);
  console.log('Withdrawal passed offline at 320, 390, 768 and 1440px. Focus, cancel, retries, stale inspection and single writes verified.');
} finally {
  await browser.close();
}
