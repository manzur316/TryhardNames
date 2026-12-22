import { normalizeSavedNameKey } from './savedNamesRepository.js';

export function favoriteScope(loading, ownerId, legacyId) {
  if (loading) return null;
  if (ownerId) return 'account:' + ownerId;
  if (legacyId) return 'legacy:' + legacyId;
  return 'guest';
}

// Only unsent, explicitly saved names are kept for this tab and owner. They
// never go into the guest keys or a server request during sign-in or refresh.
export function pendingKey(scope) {
  return scope && scope !== 'guest' ? 'tryhardnames:pending-favorites:v1:' + scope : null;
}

export function pendingNames(scope) {
  const key = pendingKey(scope);
  if (!key) return [];
  try {
    const parsed = JSON.parse(sessionStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string' && item.trim()) : [];
  } catch {
    return [];
  }
}

export function storePendingNames(scope, names) {
  const key = pendingKey(scope);
  if (!key) return;
  try {
    if (names.length) sessionStorage.setItem(key, JSON.stringify(names));
    else sessionStorage.removeItem(key);
  } catch {
    // Private mode may only allow the in-memory state.
  }
}

export function unsyncedNames(scope, rows, pending = pendingNames(scope)) {
  const synced = new Set(rows.map(row => normalizeSavedNameKey(row.name)));
  return pending.filter(name => !synced.has(normalizeSavedNameKey(name)));
}
