export function getAuthCallbackUrl(origin = getWindowOrigin()) {
  return `${origin}/auth/callback`;
}

export function sanitizeReturnTo(value, fallback = '/account', origin = getWindowOrigin()) {
  if (!value || typeof value !== 'string') return fallback;

  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('//') || /[\\\p{Cc}]/u.test(trimmed)) return fallback;

  try {
    const parsed = trimmed.startsWith('/') ? new URL(trimmed, origin) : new URL(trimmed);
    if (parsed.origin !== origin) return fallback;
    return normalizeInternalPath(`${parsed.pathname}${parsed.search}${parsed.hash}`, fallback);
  } catch {
    return fallback;
  }
}

function normalizeInternalPath(path, fallback) {
  if (!path.startsWith('/') || path.startsWith('//')) return fallback;
  if (path.startsWith('/auth/callback')) return fallback;
  if (path.startsWith('/sign-in') || path.startsWith('/sign-up')) return fallback;
  return path;
}

function getWindowOrigin() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'http://localhost:3000';
}
