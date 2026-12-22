# Gaming Passport discovery

See the [community delivery plan](PASSPORT_COMMUNITY_PLAN.md) for remaining work and release evidence.

The Players menu opens the newest listings at /players and global standings at /leaderboards. Search accepts an alias or @handle. Each distinct visible verified provider counts once. Equal scores share a position, so scores 4, 4, 3 rank 1, 1, 3. Filters preserve global positions. The signed-in player's rank is independent of pagination. This measures verified connections only.

## Visibility

Publish a Passport with at least one visible verified account. Open Public profile → Discovery. Both preferences save immediately and start off for existing and new profiles.

- Listing exposes the alias, handle, platform names and rank on public pages. Those pages can appear in searches.
- Search indexing adds the individual URL to /passport-sitemap.xml and allows a profile HTML preview with structured data. Search engines decide when to crawl, display or remove results.
- With both off, the shared link still works. Unpublish to disable the link and clear both preferences. Suspension, ownership changes and slug changes also clear them.
- Listings and individual previews use the existing publication projection. Revoking the final visible account removes eligibility. Reconnecting a visible account may restore eligibility if preferences remain on.

## Release checks

1. Apply supabase/migrations/20261222000000_passport_discovery.sql after the existing publication migrations in a test environment. The frontend and server function both need VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.
2. Run npm test, npm run build and npm run lint --prefix apps/web. For a disposable empty PostgreSQL database only, run psql -X -v ON_ERROR_STOP=1 -f scripts/test-discovery.sql. This test uses fake auth and publication tables and rolls back.
3. In a Vercel preview, check /players, /leaderboards, /passport-sitemap.xml and /id/<handle> with and without JavaScript. Confirm individual profile responses switch between noindex and index, and a private profile returns 404. Verify the Vercel function includes apps/web/dist/_app.html.
4. Confirm all four preference combinations using a signed-in owner and an anonymous visitor. Test unpublishing, account revocation and another user's attempted preference change. Apply the database migration before releasing the web build.

The first version evaluates the public projection for each opted-in Passport per listing request. Monitor database latency and review query plans as participation grows. A future optimization must preserve revocation and consent checks.
