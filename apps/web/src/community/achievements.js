// Display a server-issued achievement. Neither XP nor a display name implies a grant.
const permanent = new Map([
  ['founder','Founder'], ['early_adopter','Early adopter'], ['collector','Collector'],
]);

export function achievement(id) {
  const season = typeof id === 'string' && /^season_\d{4}-(0[1-9]|1[0-2])$/.test(id);
  const label = season ? 'Season ' + id.slice(7) : permanent.get(id);
  if (!label) return null;
  const path = '/passport/badges/' + (season ? 'season' : id);
  return { label, icon:path + '.small.webp', art:path + '.webp' };
}
