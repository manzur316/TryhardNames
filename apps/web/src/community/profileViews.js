const key = 'tn-profile-visits';

// No persistent cross-profile identifier. If storage is blocked, read only.
export function dailyViewToken(slug, storage, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const previous = JSON.parse(storage.getItem(key) || 'null');
  const tokens = new Map(previous?.day === day ? previous.tokens : []);
  if (!tokens.has(slug)) {
    tokens.set(slug, crypto.randomUUID());
    storage.setItem(key, JSON.stringify({ day, tokens: [...tokens] }));
  }
  return tokens.get(slug);
}

export function validCount(n) {
  return Number.isSafeInteger(n) && n >= 0;
}
