// Real Passport workspace, provider controls, community panel and PNG preview.
// All data stays inside an isolated browser and its in-memory request handler.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const { outputFiles } = await build({
  stdin: { resolveDir: root, loader: 'jsx', contents: `
    import { createRoot } from 'react-dom/client';
    import { MemoryRouter } from 'react-router-dom';
    import Passport from './src/pages/GamingPassportPage.jsx';
    createRoot(document.querySelector('main')).render(
      <MemoryRouter initialEntries={[location.pathname + location.search]}><Passport /></MemoryRouter>
    );
  ` },
  plugins: [{ name: 'offline', setup(builder) {
    builder.onResolve({ filter: /(?:useAuth|supabase\/client)\.js$|(?:SocialPanel|PassportVisibilityControls)\.jsx$/ },
      ({ path }) => ({ path, namespace: 'offline' }));
    builder.onLoad({ filter: /.*/, namespace: 'offline' }, () => ({ contents: `
      export default function Disabled() { return null; }
      const user = { id: 'offline' };
      const session = { user, access_token: 'offline' };
      export function useAuth() { return { user, session, isConfigured: true, isLoading: false }; }
      const client = {
        auth: { getSession: () => ({ data: { session } }) },
        from() { return this; }, select() { return this; }, eq() { return this; },
        in() { return this; }, is() { return this; }, order() { return this; },
        abortSignal() { return window.readOsu(); },
        maybeSingle() { return { data: {
          id: 'draft', owner_id: user.id, alias: 'Offline', slug: 'offline',
          status: 'published', publication_consent: true,
        } }; },
        rpc(name, args) {
          window.calls.push([name, args]);
          if (window.calls.length === 1) return { data: window.initial };
          return new Promise(resolve => { window.reply = resolve; });
        },
      };
      export async function getSupabaseRuntime() { return { client }; }
    ` }));
  } }],
  alias: { '@': join(root, 'src') },
  define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{"DEV":false,"SSR":false}' },
  loader: { '.css': 'empty', '.webp': 'dataurl' }, jsx: 'automatic', bundle: true, write: false,
});

// Steam checks the origin. Emulate it in an offline context, never forward requests.
const origin = 'https://www.tryhardnames.com';
const account = {
  id: '00000000-0000-4000-8000-000000000012', accountId: '123',
  username: 'Offline', displayName: 'Offline', bungieName: 'Offline#0000',
  library: { gameCount: null, games: [] }, destinyMemberships: [], verifiedAt: '2026-12-01T00:00:00Z',
};
const ranked = { xp: 100, level: 2, rank: 'bronze', title: 'Scout', position: 7, platforms: 1, listed: true, shared: true };
const privateOnly = { ...ranked, position: null, platforms: 0, listed: false, shared: false };
const beforeLink = { ...privateOnly, xp: 50, level: 1, rank: 'rookie', title: null };
const sync = ['passport_progress_action', { p_id: 'draft', p_action: 'sync', p_value: '' }];
const browser = await chromium.launch({ channel: 'chrome', headless: true });

async function exercise(provider, outcome) {
  const complete = outcome === 'complete';
  const page = await browser.newPage({ offline: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  page.setDefaultTimeout(6000);
  const actions = [], errors = [];
  page.on('pageerror', e => { errors.push(e.message); console.error(provider, outcome, e.message); });
  const base = '/api/v1/integrations/' + provider;
  const mutation = complete ? 'POST /complete' : 'DELETE /accounts/' + account.id;
  const osu = provider === 'osu';
  await page.exposeFunction('readOsu', () => {
    if (!osu) return { data: [] };
    const after = actions.includes(mutation) && outcome !== 'rejected';
    if (after && outcome === 'status-error') return { error: 'unavailable' };
    return { data: after === complete ? [{
      id: account.id, owner_id: 'offline', passport_id: 'draft', provider: 'osu',
      status: 'verified', visibility: 'private', external_account_id: '123',
      verified_at: account.verifiedAt, last_synced_at: account.verifiedAt,
      metadata_safe: { normalizerVersion: 'osu.private.v1', snapshot: { username: 'Offline', mode: 'osu' } },
    }] : [] };
  });
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/gaming-passport') return route.fulfill({ contentType: 'text/html', body: '<main></main>' });
    if (url.pathname.endsWith('/availability')) return route.fulfill({ json: { enabled: url.pathname === base + '/availability' } });
    if (!url.pathname.startsWith(base + '/')) return route.abort();
    const action = request.method() + ' ' + url.pathname.slice(base.length);
    actions.push(action);
    if (action === 'GET /status') {
      if (actions.length > 1 && outcome === 'status-error') return route.fulfill({ status: 503, json: {} });
      const linked = actions.length === 1 ? !complete : complete;
      return route.fulfill({ json: { accounts: linked ? [account] : [] } });
    }
    if (action !== mutation) return route.abort();
    return route.fulfill({ status: outcome === 'rejected' ? 409 : 200, json: {} });
  });
  await page.goto(origin + '/gaming-passport' + (complete ? '?' + provider + 'Link=ready' : ''));
  await page.evaluate(data => { window.initial = data; window.calls = []; }, complete ? beforeLink : ranked);
  await page.addScriptTag({ content: outputFiles[0].text });

  const studio = page.locator('.gp-share');
  const choices = studio.locator('select');
  const consent = studio.getByRole('checkbox', { name: /comfortable sharing/ });
  const download = studio.getByRole('button', { name: 'Download PNG' });
  const panel = await page.waitForSelector('.tn-community');
  const image = studio.locator('.gp-share-preview img');
  const link = page.locator('#gp-' + provider + '-linked');
  await studio.locator('summary').click();
  if (!complete) await choices.selectOption('position');
  await image.waitFor();
  const award = page.locator('.pp-notice strong');
  assert.equal(await award.count(), 0);
  if (!complete) assert.match(await image.getAttribute('alt'), /#7/);
  await consent.check();
  assert.ok(await download.isEnabled());
  const oldCard = await image.elementHandle();
  assert.deepEqual(await page.evaluate(() => window.calls), [sync]);
  if (complete) {
    await link.getByRole('button', { name: /Confirm .*link/ }).click();
  } else if (osu) {
    await link.locator('details summary').click();
    await link.getByRole('button', { name: 'Unlink account' }).click();
    await link.getByRole('button', { name: 'Confirm unlink' }).click();
  } else {
    await link.getByRole('button', { name: /Unlink .* account/ }).click();
    await link.getByRole('button', { name: 'Unlink', exact: true }).click();
  }
  if (outcome === 'rejected' || outcome === 'status-error') await link.getByRole('alert').waitFor();
  if (outcome === 'rejected') {
    assert.ok(await oldCard.evaluate(el => el.isConnected));
    assert.deepEqual(await page.evaluate(() => window.calls), [sync]);
    assert.deepEqual(actions, osu ? [mutation] : ['GET /status', mutation]);
  } else {
    // Leave the progress response pending. No prior position, image, sharing
    // permission or reward should survive, even when the status read failed.
    await page.waitForFunction(() => typeof window.reply === 'function');
    await page.getByText('Loading your progress…').waitFor();
    assert.equal(await panel.evaluate(el => el.isConnected), false);
    assert.equal(await oldCard.evaluate(el => el.isConnected), false);
    assert.equal(await studio.count(), 0);
    assert.equal(await page.locator('.gp-earned-title').count(), 0);
    const updated = complete ? { ...privateOnly, title: null } : privateOnly;
    await page.evaluate(data => window.reply({ data }), updated);
    await page.getByText(updated.xp + ' Passport XP', { exact: true }).waitFor();
    if (complete) {
      await award.waitFor();
      assert.equal(await award.textContent(), 'Level up! Level 2');
    } else assert.equal(await award.count(), 0);
    await studio.locator('summary').waitFor();
    assert.equal(await studio.evaluate(el => el.open), false);
    await studio.locator('summary').click();
    await image.waitFor();
    assert.match(await image.getAttribute('alt'), /0 public platforms/);
    assert.equal(await choices.locator('option[value="position"]').count(), 0);
    assert.equal(await consent.isChecked(), false);
    assert.ok(await download.isDisabled());
    if (complete) await link.locator('article').waitFor();
    else assert.equal(await link.locator('article').count(), 0);
    assert.deepEqual(await page.evaluate(() => window.calls), [sync, sync]);
    assert.deepEqual(actions, osu ? [mutation] : ['GET /status', mutation, 'GET /status']);
  }
  assert.deepEqual(errors, []);
  await page.close();
}

try {
  for (const provider of ['steam', 'osu', 'bungie', 'roblox']) {
    for (const outcome of ['unlink', 'status-error', 'rejected', 'complete']) await exercise(provider, outcome);
  }
  console.log('PASS · Steam, osu!, Bungie and Roblox · unlink, failed status, rejected unlink and completion');
} finally { await browser.close(); }
