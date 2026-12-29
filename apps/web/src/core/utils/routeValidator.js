import {
  APP_REGISTERED_STATIC_PATHS,
  isAppRegisteredDynamicRoute,
  isAppRegisteredStaticRoute,
  META_OR_EDGE_PATHS,
} from '../routing/routeCatalog.js';
import { isValidSlug } from '../../utils/pageLoader.js';
import { LEGACY_ROUTE_MAP } from '../routing/legacyRoutes.js';

/**
 * Known static SPA paths — alias of catalog for tooling (`productionValidation`, legacy imports).
 * @type {readonly string[]}
 */
export const VALID_ROUTES = APP_REGISTERED_STATIC_PATHS;

/**
 * Legacy regex list — superseded by `routeCatalog` + `isValidSlug` for dynamic programmatic URLs.
 * Kept as empty frozen array so imports do not break; use `isValidRoute()` instead.
 * @deprecated
 */
export const VALID_PATTERNS = Object.freeze([]);

export const sanitizePathname = (pathname) => {
  if (!pathname) return '/';
  const sanitized = pathname.replace(/\/+/g, '/').toLowerCase();
  return sanitized.length > 1 && sanitized.endsWith('/') ? sanitized.slice(0, -1) : sanitized;
};

export const getClosestValidRoute = (pathname) => {
  const sanitized = sanitizePathname(pathname);

  return LEGACY_ROUTE_MAP[sanitized] || null;
};

export const isLegacyRoute = (pathname) => {
  return getClosestValidRoute(pathname) !== null;
};

/**
 * Whether `pathname` is allowed in this app: static catalog, meta file paths, or valid programmatic slug.
 */
export const isValidRoute = (pathname) => {
  const sanitized = sanitizePathname(pathname);
  if (isAppRegisteredStaticRoute(sanitized)) return true;
  if (isAppRegisteredDynamicRoute(sanitized)) return true;
  if (META_OR_EDGE_PATHS.includes(sanitized)) return true;
  return isValidSlug(sanitized);
};

export const validateURL = (url) => {
  try {
    const parsedUrl = new URL(url, window.location.origin);
    return isValidRoute(parsedUrl.pathname);
  } catch {
    return false;
  }
};
