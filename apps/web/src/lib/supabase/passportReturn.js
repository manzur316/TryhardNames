import { isCanonicalPublicSlug } from '../../gaming-passport/domain/contracts.js';

// The registered callback stays fixed. Keep only a public path in this tab,
// without referral tags, player searches, provider parameters or credentials.
const key = 'tn-passport-auth-return';
const lifetime = 15 * 60 * 1000;

function allowed(path) {
  return path === '/gaming-passport' || path === '/leaderboards?board=following'
    || (typeof path === 'string' && path.startsWith('/id/') && isCanonicalPublicSlug(path.slice(4)));
}

export function clearPassportReturn() {
  try { window.sessionStorage.removeItem(key); } catch { /* Optional storage. */ }
}

export async function startWithPassportReturn(path, start) {
  clearPassportReturn();
  if (allowed(path)) {
    try {
      window.sessionStorage.setItem(key, JSON.stringify({ path, time: Date.now() }));
    } catch { /* Sign-in still works without storage. */ }
  }
  try {
    const result = await start();
    if (!result.ok || result.data?.session) clearPassportReturn();
    return result;
  } catch {
    clearPassportReturn();
    return { ok: false, error: 'Unable to start authentication. Please try again.' };
  }
}

export function takePassportReturn() {
  try {
    const raw = window.sessionStorage.getItem(key);
    window.sessionStorage.removeItem(key);
    const pending = JSON.parse(raw);
    if (allowed(pending?.path) && Number.isSafeInteger(pending.time)) {
      const age = Date.now() - pending.time;
      if (age >= 0 && age < lifetime) return pending.path;
    }
  } catch { /* Use the normal account destination. */ }
  return '/account';
}
