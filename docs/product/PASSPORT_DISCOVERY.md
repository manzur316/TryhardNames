# Gaming Passport discovery

See the [community delivery plan](PASSPORT_COMMUNITY_PLAN.md) for remaining work and release evidence.

Gaming Passport has a direct tab in the main navigation. Its short label is Passport. The homepage shows the current generator result in an illustrative card. The four emblems represent supported providers. Open Passport carries the name in router state in the same tab. The editor consumes the suggestion once and offers Use this alias or Dismiss. Accepting changes only the draft. Saving and publishing remain separate. Opening the tab directly skips the suggestion.

Discover players opens the newest listings at /players. Community links to global standings at /leaderboards. Search accepts an alias or @handle. Each distinct visible verified provider counts once. Equal scores share a position, so scores 4, 4, 3 rank 1, 1, 3. Filters preserve global positions. The signed-in player's rank is independent of pagination. This measures verified connections only.

When the server returns your position, you can compare it with a player on another page or in filtered results. Comparisons use standings on the selected board. Signing out or losing eligibility clears the personal comparison. A successful account link or removal invalidates the old share preview and refreshes your position before you can export a new card.

Signing in from a public Passport returns to that profile. Following a player still requires an explicit action. A Google sign-in or an email confirmation can recover the intended destination from the same tab for 15 minutes. Only a canonical public profile path, the editor or the Following board can be remembered. The registered callback URL stays fixed. The path is consumed once. A missing, expired or invalid destination falls back to the account page.

The Season archive in Leaderboards defaults to the latest closed UTC month. Select any available month or open a ranked season from Passport history. A month without public participants shows an empty table. Search and platform filters preserve the original positions, including gaps after a player withdraws. The current season counts participation XP only. No official game skill is inferred.

## Visibility

Publish a Passport with at least one visible verified account. Open Public profile → Discovery. Both permissions default to off. Each change saves separately. Returning to the tab refreshes both values. The owner must confirm listing removal because it clears rank history, disables public XP and removes follows, followers and alerts. It also closes challenges. The search permission and public link are independent.

- Listing exposes the alias, handle, platform names and rank on public pages. Those pages can appear in searches.
- Search indexing adds the individual URL to /passport-sitemap.xml and allows a profile HTML preview with structured data. The social image is a 1200 × 630 PNG using the public alias or handle, verified provider count and shared artwork. The service checks visibility on every request. It caches only the background in memory. External services may retain prior copies. Search engines decide when to crawl, display or remove results.
- With both off, the shared link still works. Unpublish to disable the link and clear both preferences. Suspension, ownership changes and slug changes also clear them.
- Listings and individual previews use the existing publication projection. Revoking the final visible account removes eligibility. Reconnecting a visible account may restore eligibility if preferences remain on.
- A listing can use the public Moonlit portrait and its automatic frame. The directory receives a boolean for that choice. It does not need the private editor scene. An approved avatar takes priority over the default portrait.
- Make private asks for confirmation with Keep public focused. Withdrawing permanently removes global rank history, follows, followers, alerts and challenges. Linked accounts, earned XP and blocks remain. Press Escape to cancel before confirming.

## Release checks

Only the existing TryhardNames production project is authorized. Use offline unit and build checks, then verify the destination, migration history and read-only production state. Never run fixture or reset scripts on production. Apply reviewed additive migrations in order before the matching application release. Keep the previous application version available for rollback and keep consent data intact.

Verify /players, /leaderboards, /passport-sitemap.xml and consented /id/ links both with and without JavaScript. Check noindex, canonical URLs, 404s, image dimensions and removal after voluntary withdrawal. Do not change users' choices to test a flow. The deployment must include apps/web/dist/_app.html, apps/web/src/community/horizon.webp, the Rajdhani font referenced by the image renderer, VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.

Directory queries use the active public link epoch and selected providers. Only Steam games selected for public display enter game search. Monitor database latency and query plans as participation grows.
