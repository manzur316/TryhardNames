import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { favoriteScope, pendingKey } from '../../src/saved-names/data/favoriteScope.js';

const readWeb = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const readRepo = (path) => readFileSync(new URL(`../../../../${path}`, import.meta.url), 'utf8');

const migrationName = readdirSync(new URL('../../../../supabase/migrations', import.meta.url))
  .find((name) => /saved_names\.sql$/.test(name));
const migrationSource = readRepo(`supabase/migrations/${migrationName}`);
const dbTestSource = readRepo('supabase/tests/database/saved_names_test.sql');
const repositorySource = readWeb('src/saved-names/data/savedNamesRepository.js');
const favoritesContextSource = readWeb('src/contexts/FavoritesContext.jsx');
const accountPageSource = readWeb('src/pages/AccountPage.jsx');
const favoriteStarSource = readWeb('src/components/FavoriteStarButton.jsx');
const minimalPeekSource = readWeb('src/components/MinimalFavoritesPeek.jsx');
const docsSource = readRepo('docs/product/SAVED_NAMES_PERSISTENCE.md');
const packageJson = JSON.parse(readWeb('package.json'));

describe('Saved Names Supabase persistence', () => {
  it('separates pending auth, guest, legacy and account storage even for equal provider IDs', () => {
    assert.equal(favoriteScope(true, 'a', 'b'), null);
    assert.equal(favoriteScope(false), 'guest');
    assert.equal(pendingKey(null), null);
    assert.equal(pendingKey('guest'), null);
    const account = favoriteScope(false, 'a', 'b');
    assert.equal(account, favoriteScope(false, 'a'));
    const keys = [account, favoriteScope(false, 'b'), favoriteScope(false, null, 'a')].map(pendingKey);
    assert.ok(keys.every(key => key && key !== 'tryhardnames:favorites:v1' && key !== 'tryhard_favorites'));
    assert.equal(new Set(keys).size, 3);
  });

  it('keeps sign-in read-only, hides stale snapshots and ignores late owner responses', () => {
    const load = favoritesContextSource.slice(favoritesContextSource.indexOf('const loadFavorites ='),
      favoritesContextSource.indexOf('const replace ='));
    assert.match(load, /if \(scope === 'guest'\) \{\s+const names = readUnifiedFavoriteNames\(\)/);
    assert.match(load, /if \(scope !== 'guest'\) return;\s+return subscribeFavorites/);
    assert.doesNotMatch(load, /upsertSavedName|deleteSavedName|writeUnifiedFavoriteNames/);
    assert.match(load, /if \(!valid\(\)\) return;/);
    assert.match(favoritesContextSource, /snapshot\?\.store === store \? snapshot.state : initialState/);
    assert.match(favoritesContextSource, /store.active = false; store.revision\+\+/);
    assert.match(repositorySource, /row\?\.owner_id === ownerId/);
    assert.match(minimalPeekSource, /if \(favoritesContext\) return;\s+setItems/);
  });

  it('never enables the legacy endpoint and uses an invoker view when the old table exists', () => {
    const sql = readRepo('supabase/migrations/20261223000000_saved_names_owner_sync.sql').replaceAll('\r\n','\n');
    assert.match(sql, /if to_regclass\('public.account_saved_names'\) is not null then\s+return;/);
    assert.match(sql, /if to_regclass\('public.saved_names'\) is not null then\s+create view public.account_saved_names with \(security_invoker=true\)/);
    assert.match(sql, /from public.saved_names where owner_id = \(select auth.uid\(\)\)\s+with local check option;\s+else/);
    assert.doesNotMatch(sql, /(?:create table|alter table|create view|on table) public\.saved_names/i);
    assert.match(sql, /if to_regprocedure\('private.set_updated_at\(\)'\) is null then/);
    const body = sql.slice(sql.indexOf('create table public.account_saved_names'), sql.indexOf('end;\n$saved_names$'));
    const normalize = value => value.replaceAll('account_saved_names','saved_names').replaceAll('(select auth.uid())','auth.uid()')
      .replace('pg_catalog.gen_random_uuid()', 'extensions.gen_random_uuid()').replace(/\s+/g, ' ').trim();
    const [definition, grants] = body.split('end if;');
    const [ddl, policies] = definition.split('create policy "account_saved_names_select_own"');
    assert.equal(normalize(ddl + grants + 'create policy "account_saved_names_select_own"' + policies), normalize(migrationSource));
    assert.doesNotMatch(sql, /drop table|truncate|insert into|grant all/i);
    assert.equal(repositorySource.match(/\.from\('account_saved_names'\)/g)?.length, 5);
    assert.doesNotMatch(repositorySource, /\.from\('saved_names'\)/);
    assert.match(favoritesContextSource, /useSyncExternalStore\(watchLegacy, legacyIdentity, \(\) => ''\)/);
  });

  it('creates public.saved_names with owner-only constraints', () => {
    assert.ok(migrationName);
    assert.match(migrationSource, /create table public\.saved_names/);
    assert.match(migrationSource, /owner_id uuid not null references auth\.users\(id\) on delete cascade/);
    assert.match(migrationSource, /constraint saved_names_owner_name_key_uid unique \(owner_id, name_key\)/);
    assert.match(migrationSource, /constraint saved_names_name_key_canonical/);
    assert.match(migrationSource, /regexp_replace\(btrim\(name_key\)/);
    assert.match(migrationSource, /constraint saved_names_name_trimmed/);
    assert.match(migrationSource, /alter table public\.saved_names enable row level security/);
    assert.match(migrationSource, /create policy "saved_names_select_own"/);
    assert.match(migrationSource, /create policy "saved_names_insert_own"/);
    assert.match(migrationSource, /create policy "saved_names_update_own"/);
    assert.match(migrationSource, /create policy "saved_names_delete_own"/);
  });

  it('does not grant anon or public access to saved_names', () => {
    assert.match(migrationSource, /revoke all on table public\.saved_names from anon/);
    assert.match(migrationSource, /revoke all on table public\.saved_names from public/);
    assert.doesNotMatch(migrationSource, /grant\s+.+\s+on\s+.*saved_names\s+to\s+anon/i);
    assert.doesNotMatch(migrationSource, /grant\s+.+\s+on\s+.*saved_names\s+to\s+public/i);
    assert.match(dbTestSource, /anon cannot select saved_names/);
    assert.match(dbTestSource, /owner cannot update owner_id/);
  });

  it('exports the saved names repository contract', () => {
    [
      'mapSavedNameRow',
      'buildSavedNamePayload',
      'validateSavedNameInput',
      'listSavedNames',
      'upsertSavedName',
      'deleteSavedName',
      'deleteSavedNameByName',
    ].forEach((name) => {
      assert.match(repositorySource, new RegExp(`export (async )?function ${name}`));
    });
    assert.match(repositorySource, /normalizeSavedNameKey/);
    assert.doesNotMatch(repositorySource, /rawPayload|accessToken|provider_token|riot|discord/i);
  });

  it('uses Supabase when Parent Auth session exists and preserves local fallback', () => {
    assert.match(favoritesContextSource, /useAuth/);
    assert.match(favoritesContextSource, /auth\.session\?\.user\?\.id/);
    assert.match(favoritesContextSource, /getSupabaseRuntime/);
    assert.match(favoritesContextSource, /await listSavedNames\(client, auth.session\)/);
    assert.doesNotMatch(favoritesContextSource + repositorySource, /syncLocalFavoriteNamesToAccount/);
    assert.match(favoritesContextSource, /readUnifiedFavoriteNames/);
    assert.match(favoritesContextSource, /local-fallback/);
    assert.match(favoritesContextSource, /legacy-pocketbase/);
  });

  it('keeps Account Dashboard Saved Names wired without legacy lineup UX', () => {
    assert.match(accountPageSource, /Saved Names/);
    assert.match(accountPageSource, /Synced to this account/);
    assert.match(accountPageSource, /Saved locally on this device/);
    assert.match(accountPageSource, /favoritesContext\?\.removeFavorite/);
    assert.doesNotMatch(accountPageSource, /Lineup|Copy pack|Export Discord Pack|Recent picks/);
  });

  it('mirrors explicit removals to existing legacy storage so deleted names cannot reappear', () => {
    assert.match(favoritesContextSource, /if \(scope === 'guest'\) writeUnifiedFavoriteNames/);
    assert.match(favoritesContextSource, /replace\(store.state.favorites.filter/);
    assert.match(favoritesContextSource, /clearFavorites = useCallback\(\(\) => remove\(store.state.favorites\)/);
    assert.doesNotMatch(favoritesContextSource, /mirrorLegacy: false/);
    assert.match(readWeb('src/utils/favoritesSoT.js'), /mirrorLegacy = true/);
  });

  it('keeps FavoriteStarButton and MinimalFavoritesPeek on the canonical context path', () => {
    assert.match(favoriteStarSource, /FavoritesContext/);
    assert.match(favoriteStarSource, /favoritesContext\?\.addFavorite/);
    assert.match(favoriteStarSource, /favoritesContext\?\.removeFavorite/);
    assert.match(minimalPeekSource, /FavoritesContext/);
    assert.match(minimalPeekSource, /favoritesContext\?\.removeFavorite/);
  });

  it('documents scope and non-goals without provider runtime claims', () => {
    assert.match(docsSource, /Saved Names Supabase Persistence/);
    assert.match(docsSource, /favorite\/star canonical/i);
    assert.match(docsSource, /owner-only RLS/i);
    assert.match(docsSource, /Local fallback/i);
    assert.match(docsSource, /no providers/i);
    assert.doesNotMatch(`${docsSource}\n${favoritesContextSource}\n${accountPageSource}`, /Riot OAuth is live|Discord OAuth is live|Continue with Riot|Continue with Discord/i);
  });

  it('is included in auth tests and repository tests are included in npm test', () => {
    assert.match(packageJson.scripts['test:auth'], /saved-names-persistence\.test\.js/);
    assert.match(packageJson.scripts.test, /saved-names\/repository\.test\.js/);
  });
});
