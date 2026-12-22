# Gaming Passport discovery

See the [community delivery plan](PASSPORT_COMMUNITY_PLAN.md) for remaining work and release evidence.

The Players menu opens the newest listings at /players and global standings at /leaderboards. Search accepts an alias or @handle. Each distinct visible verified provider counts once. Equal scores share a position, so scores 4, 4, 3 rank 1, 1, 3. Filters preserve global positions. The signed-in player's rank is independent of pagination. This measures verified connections only.

The Season archive in Leaderboards defaults to the latest closed UTC month. Select any available month or open a ranked season from Passport history. A month without public participants shows an empty table. Search and platform filters preserve the original positions, including gaps after a player withdraws. The current season counts participation XP only. No official game skill is inferred.

## Visibility

Publish a Passport with at least one visible verified account. Open Public profile → Discovery. Both preferences save immediately and start off for existing and new profiles.

- Listing exposes the alias, handle, platform names and rank on public pages. Those pages can appear in searches.
- Search indexing adds the individual URL to /passport-sitemap.xml and allows a profile HTML preview with structured data. Search engines decide when to crawl, display or remove results.
- With both off, the shared link still works. Unpublish to disable the link and clear both preferences. Suspension, ownership changes and slug changes also clear them.
- Listings and individual previews use the existing publication projection. Revoking the final visible account removes eligibility. Reconnecting a visible account may restore eligibility if preferences remain on.

## Release checks

Only the existing TryhardNames production project is authorized. Use offline unit and build checks, then verify the destination, migration history and read-only production state. Never run fixture or reset scripts on production. Apply reviewed additive migrations in order before the matching application release. Keep the previous application version available for rollback and keep consent data intact.

Verify /players, /leaderboards, /passport-sitemap.xml and consented /id/ links both with and without JavaScript. Check noindex, canonical URLs, 404s, image dimensions and removal after voluntary withdrawal. Do not change users' choices to test a flow. The deployment must include apps/web/dist/_app.html, VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.

Directory queries use the active public link epoch and selected providers. Only Steam games selected for public display enter game search. Monitor database latency and query plans as participation grows.
