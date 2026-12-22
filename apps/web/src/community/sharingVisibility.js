// A return from another tab or a native share sheet can deliver several events.
// Arm on departure, consume once on return, never poll an active editor.
export function watchSharingReturn(onReturn, host = window, page = document) {
  let away = page.hidden;
  const leave = () => { away = true; };
  const resume = () => {
    if (!away || page.hidden) return;
    away = false;
    onReturn();
  };
  const visibility = () => page.hidden ? leave() : resume();
  host.addEventListener('blur', leave);
  host.addEventListener('pagehide', leave);
  host.addEventListener('focus', resume);
  host.addEventListener('pageshow', resume);
  page.addEventListener('visibilitychange', visibility);
  return () => {
    host.removeEventListener('blur', leave);
    host.removeEventListener('pagehide', leave);
    host.removeEventListener('focus', resume);
    host.removeEventListener('pageshow', resume);
    page.removeEventListener('visibilitychange', visibility);
  };
}

// A progress sync records milestones and position history. Use only owner reads
// and the exact public projection here, never a directory search or an XP action.
export async function readSharingVisibility(client, passport, progress) {
  const { id, ownerId, slug, updatedAt } = passport;
  if (!id || !ownerId || !slug || !updatedAt) throw Error('Missing owner');
  const [owner, preferences] = await Promise.all([
    client.from('gaming_passports').select('id,owner_id,slug,status,publication_consent,suspended_at,updated_at')
      .eq('id', id).eq('owner_id', ownerId).eq('slug', slug).maybeSingle(),
    client.rpc('discovery_preferences', { p_id: id }),
  ]);
  const row = owner.data;
  const listed = preferences.data?.listed;
  if (owner.error || preferences.error || row?.id !== id || row.owner_id !== ownerId || row.slug !== slug
    || row.updated_at !== updatedAt || row.status !== 'published' || row.publication_consent !== true
    || row.suspended_at !== null || typeof listed !== 'boolean') throw Error('Publication not confirmed');

  // A link-only Passport can still be shared, without a leaderboard position.
  if (!listed) return { ...progress, listed:false, shared:false, position:null, positionHistory:[] };
  const { data, error } = await client.rpc('discover_players', { mode:'profile', term:slug });
  // Search-disabled profiles intentionally omit slug and platform count.
  if (error || typeof data?.indexable !== 'boolean' || ((data.indexable || data.slug != null) && data.slug !== slug)) {
    throw Error('Profile not confirmed');
  }
  const shared = data.progress?.shared === true && typeof progress.rank === 'string' && data.progress.rank === progress.rank;
  // Directory consent is independent of indexing. If neither public XP nor
  // a provider count confirms membership, check only this public Passport.
  let count = data.platforms;
  if (count == null && !shared && progress.position) {
    const result = await client.rpc('get_public_gaming_passport_projection', { public_slug:slug });
    const profile = result.data;
    if (result.error || profile?.slug !== slug || !Array.isArray(profile.games)) throw Error('Platforms not confirmed');
    count = profile.alias?.trim() ? new Set(profile.games.map(game => game.provider).filter(Boolean)).size : 0;
  }
  const eligible = count == null ? shared : Number.isSafeInteger(count) && count > 0 && count === progress.platforms;
  return { ...progress, listed, shared, position:eligible ? progress.position : null };
}
