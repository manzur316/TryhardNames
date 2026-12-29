import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const pageSource = read('src/pages/GamingPassportPage.jsx');
const workspaceSource = read('src/gaming-passport/components/PassportWorkspace.jsx');
const workspaceStyles = read('src/gaming-passport/passport.css');
const appSource = read('src/App.jsx');
const navigationSource = read('src/core/components/Navigation.jsx');
const routeCatalogSource = read('src/core/routing/routeCatalog.js');
const signInSource = read('src/pages/auth/SignInPage.jsx');

describe('Unified Gaming Passport workspace and policy', () => {
  it('registers /gaming-passport as a public app route', () => {
    assert.match(appSource, /path="\/gaming-passport"/);
    assert.match(routeCatalogSource, /'\/gaming-passport'/);
  });

  it('exposes Gaming Passport in primary navigation', () => {
    assert.match(navigationSource, /to="\/gaming-passport"/);
    assert.match(navigationSource, /Gaming Passport/);
  });

  it('contains Riot review copy without claiming live Riot OAuth or rankings', () => {
    assert.match(pageSource, /Pending Riot approval/);
    assert.match(pageSource, /Riot Sign On/);
    assert.match(pageSource, /No custom competitive rating/);
    assert.match(pageSource, /No ladder calculator/);
    assert.match(pageSource, /No third-party stats clone/);
    assert.match(pageSource, /No in-game recommendations/);
    assert.match(pageSource, /No alternative ranking system/);
    assert.match(pageSource, /No hidden player data/);
    assert.match(pageSource, /does\s+not claim Riot account linking\s+is live today/);
    assert.match(pageSource, /does not claim a\s+production Riot key/);
    assert.doesNotMatch(pageSource, /Riot OAuth is live in production/i);
    assert.doesNotMatch(pageSource, /Riot OAuth is now live/i);
    assert.doesNotMatch(pageSource, /production Riot key exists\b/i);
    assert.doesNotMatch(pageSource, /real Riot data is live\b/i);
  });

  it('uses a theme-aware page surface instead of a dark-only root', () => {
    assert.doesNotMatch(pageSource, /min-h-screen bg-slate-950 text-slate-100/);
    assert.match(pageSource, /bg-slate-50/);
    assert.match(pageSource, /dark:bg-slate-950/);
    assert.match(pageSource, /text-slate-950 dark:text-white/);
    assert.match(workspaceStyles, /--gp-panel: #fff/);
    assert.match(workspaceStyles, /\.dark \.gp-workspace/);
    assert.match(workspaceStyles, /--gp-panel: #15181d/);
    assert.match(workspaceStyles, /background: var\(--gp-input\)/);
    assert.match(workspaceStyles, /color: var\(--gp-text\)/);
  });

  it('uses accessible, labeled swatches and a single shared editor', () => {
    assert.match(pageSource, /<PassportWorkspace/);
    assert.match(workspaceSource, /aria-pressed=\{form.sceneConfig.accent === color\}/);
    assert.match(workspaceSource, /aria-labelledby="gp-accent-label"/);
    assert.match(workspaceStyles, /color: #141518/);
    assert.match(workspaceStyles, /:focus-visible/);
    assert.doesNotMatch(navigationSource, /to="\/identity-kit"/);
  });

  it('keeps Parent Auth and future linked providers separate', () => {
    assert.match(pageSource, /Sign in to TryhardNames with Google or email/);
    assert.match(pageSource, /Riot and Discord are planned as linked accounts, not sign-in methods/);
    assert.doesNotMatch(pageSource, /Parent Auth|LeagueOfLegendsAdapter|RiotProvider/);
  });

  it('renders the Riot legal notice visibly in page source', () => {
    assert.match(pageSource, /Riot Games notice/);
    assert.match(pageSource, /Riot Games does not sponsor, approve, or operate TryhardNames Gaming Passport/);
  });

  it('does not import Riot-owned visual assets or logos', () => {
    assert.doesNotMatch(pageSource, /RiotLogo|riot-logo|riotLogo/);
    assert.doesNotMatch(pageSource, /riot[^'"]*\.(png|svg|webp|jpg|jpeg)/i);
  });

  it('keeps Google Parent Auth free of gaming provider login copy', () => {
    assert.match(signInSource, /Continue with Google/);
    assert.doesNotMatch(signInSource, /Continue with Riot/);
    assert.doesNotMatch(signInSource, /Continue with Discord/);
  });
});
