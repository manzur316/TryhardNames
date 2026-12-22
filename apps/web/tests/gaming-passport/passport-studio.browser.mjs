// Local visual regression. Install playwright-core in an isolated folder and pass its module URL.
// A temporary Chromium profile connects to the local fixture server only.
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const out = join(root, '../../docs/design/passport-review');
await mkdir(out, { recursive: true });
process.chdir(root);
const origin = 'http://127.0.0.1:4421';
const fixture = 'http://127.0.0.1:4422';
process.env.VITE_SUPABASE_URL = fixture;
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test';
const date = '2026-12-21T17:00:00.000Z';
const passport = {
  schemaVersion: 2, slug: 'novavale', alias: 'NovaVale', avatarUrl: '', updatedAt: date, publishedAt: date,
  bio: 'Space explorer, racer and rhythm game collector.',
  scene: { themeId: 'theme.obsidian-pulse', accent: 'cyan', avatarFrameId: 'cyber', backgroundId: 'amethyst-citadel' },
  games: ['steam','osu','roblox','bungie'].map((provider,index) => ({
    provider, username: ['NovaVale','NovaBeats','ValeOrbit','NovaVale#1000'][index], displayName: '', updatedAt: date,
    stale: provider === 'bungie', verifiedAt: date,
    stats: provider === 'osu' ? { mode: 'osu!', pp: 1482, globalRank: 217678, countryRank: 450, accuracyPercent: 96.2, medals: 4 } : null,
  })),
};
const server = await createServer({ cacheDir: 'node_modules/.vite-passport-review', server: { host: '127.0.0.1', port: 4421, strictPort: true, hmr: false } });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  await server.listen();
  const page = await browser.newPage({ colorScheme: 'dark', reducedMotion: 'reduce', timezoneId: 'UTC' });
  const errors = [];
  const row = { id:'test-passport', owner_id:'mock-owner', status:'published', slug:passport.slug,
    alias: passport.alias, scene_config:passport.scene, bio_short: passport.bio, updated_at:date, published_at:date };
  const accounts = passport.games.map(({provider,username}, index) => ({ provider, username, id:'sample-'+index, selected:true, showStats:provider === 'osu' }));
  let preferences = { listed:false, searchable:false };
  let projection = passport;
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === origin && !url.pathname.startsWith('/api/')) return route.continue();
    if (url.origin === fixture) {
      const method = url.pathname.split('/').at(-1);
      if (method === 'discovery_preferences' && route.request().method() === 'POST') {
        const body = route.request().postDataJSON();
        assert.ok(body.p_listed === undefined || body.p_searchable === undefined);
        if (typeof body.p_listed === 'boolean') preferences.listed = body.p_listed;
        if (typeof body.p_searchable === 'boolean') preferences.searchable = body.p_searchable;
      }
      const data = method === 'get_public_gaming_passport_projection' ? projection : {
        discover_players: { indexable:projection !== null },
        gaming_passports: [row],
        manage_passport_publication: { passport:row, accounts },
        discovery_preferences: preferences,
      }[method] ?? [];
      return route.fulfill({ body: JSON.stringify(data), contentType:'application/json', headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    return route.abort();
  });
  async function capture(name, { detail = false, stress = false } = {}) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(el => el.complete || el.loading !== 'lazy' ? el.decode().catch(() => {}) : null));
    });
    if (!detail) await page.evaluate(() => window.scrollTo(0,0));
    const metrics = await page.evaluate(() => ({
      width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
      alias: document.getElementById('gp-alias')?.getBoundingClientRect().top,
      loaded: document.querySelector('.gp-owner-backdrop')?.naturalWidth,
    }));
    console.log(name, metrics);
    assert.equal(metrics.width, metrics.scrollWidth);
    assert.ok(metrics.loaded > 0);
    if (metrics.alias && !stress) assert.ok(metrics.alias < page.viewportSize().height - 44);
    if (stress) return;
    await page.screenshot({ path: join(out, name + '.png') });
  }
  page.setDefaultTimeout(15000);
  for (const [width,height] of [[390,844],[768,1024],[1440,900]]) {
    await page.setViewportSize({ width, height });
    await page.goto(origin + '/gaming-passport');
    await page.locator('#gp-alias').waitFor();
    await capture('editor-' + width);
    await page.getByRole('button',{ name:'Astral Nexus' }).click();
    await page.locator('[data-background="astral-nexus"]').waitFor();
    await page.locator('[data-frame="astral"]').waitFor();
    await page.getByRole('button',{ name: 'Edit avatar', exact: true }).click();
    await page.locator('#gp-avatar:focus').waitFor();
    await page.getByRole('button',{ name: 'Appearance', exact: true }).click();
    await page.locator('.gp-background-picker summary').click();
    await page.locator('.gp-background-picker input[value="sky-islands"]').check();
    await page.locator('.gp-frame-picker input[value="glacier"]').check();
    if (width === 390) {
      await page.locator('.gp-inspector-tabs').scrollIntoViewIfNeeded();
      await page.locator('.gp-inspector-tabs').evaluate(el => el.scrollIntoView({ block:'start' }));
      await capture('appearance-390', { detail:true });
    }
    await page.getByRole('button',{ name: 'Edit', exact: true }).click();
    await page.locator('#gp-alias:focus').waitFor();
    await page.locator('#gp-alias').fill('NovaVale');
    await page.locator('.gp-save-inline').click();
    await page.getByText('Draft saved on this device.').waitFor();
    await page.getByRole('button',{ name:'Preview', exact:true }).click();
    await page.locator('.gp-inspector').waitFor({ state:'hidden' });
    assert.equal(await page.locator('.gp-edit-avatar').count(),0);
    await page.evaluate(() => localStorage.clear());
    await page.goto(origin + '/id/novavale');
    await page.getByRole('heading',{ name:'NovaVale', exact:true, level:1 }).waitFor();
    assert.equal(await page.locator('.gp-game-highlight').count(),4);
    await capture('profile-' + width);
    await page.locator('.gp-game-highlight').nth(1).click();
    assert.equal(new URL(page.url()).hash,'#gp-public-game-1');
    if (width === 1440) await capture('accounts-1440', { detail:true });
  }
  passport.alias = 'W'.repeat(64);
  passport.bio = 'Long word ' + 'v'.repeat(190);
  passport.avatarUrl = 'https://invalid.example/absent';
  passport.games[0].username = 'w'.repeat(64);
  await page.setViewportSize({ width:320, height:640 });
  await page.goto(origin + '/id/novavale');
  await page.getByRole('heading',{ name:passport.alias, exact:true, level:1 }).waitFor();
  await page.locator('.gp-avatar-frame span').waitFor();
  await capture('long-profile-320', { stress:true });
  projection = null;
  await page.reload();
  await page.getByRole('heading', { name:'Passport not available' }).waitFor();
  assert.equal(await page.locator('.gp-profile-presentation').count(),0);
  projection = passport;
  await page.goto(origin + '/gaming-passport');
  await page.locator('#gp-alias').waitFor();
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await page.locator('#gp-alias').fill(passport.alias);
  await page.locator('#gp-bio').fill(passport.bio);
  await capture('long-editor-320', { stress:true });
  await page.getByRole('button',{ name:'Edit', exact:true }).click();
  await page.locator('#gp-alias:focus').waitFor();
  await page.route(origin + '/src/core/hooks/useAuth.js*', route => route.fulfill({
    contentType: 'application/javascript',
    body: "const user = {id:'mock-owner'}; export const useAuth = () => ({ user, session:{user}, isConfigured:true });",
  }));
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin + '/gaming-passport');
  await page.getByRole('button',{ name:'Public profile', exact:true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Visible game accounts').waitFor();
  const listing = dialog.getByRole('checkbox',{ name:/List my public/ });
  await listing.click();
  await dialog.getByText('Discovery settings saved.').waitFor();
  assert.ok(await listing.isChecked());
  assert.deepEqual(preferences,{listed:true,searchable:false});
  assert.equal(await dialog.evaluate(el=>el.scrollWidth === el.clientWidth),true);
  await page.screenshot({path:join(out,'privacy-390.png')});
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
