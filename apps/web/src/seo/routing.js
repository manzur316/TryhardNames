import { APP_REGISTERED_STATIC_PATHS } from '../core/routing/routeCatalog.js';
import { LEGACY_ROUTE_MAP } from '../core/routing/legacyRoutes.js';
import { getAllValidSlugs } from '../utils/pageLoader.js';
import { getPrerenderPaths, prerenderDestination } from './prerender.js';

export const NOINDEX_PATHS = ['/account', '/auth/callback', '/sign-in', '/sign-up', '/favorites', '/404'];

export function getSeoRouting() {
  const redirectMap = { ...LEGACY_ROUTE_MAP, '/identity-kit': '/gaming-passport', '/index.html': '/' };
  const prerenderPaths = new Set(getPrerenderPaths());
  for (const path of prerenderPaths) {
    if (path !== '/') redirectMap[prerenderDestination(path)] = path;
  }
  const paths = [...new Set([...APP_REGISTERED_STATIC_PATHS, ...getAllValidSlugs().map(slug => '/' + slug)])]
    .filter(path => path !== '/' && path !== '/404' && !redirectMap[path]).sort();
  return {
    redirects: Object.entries(redirectMap).map(([source, destination]) => ({ source, destination, permanent: true })),
    headers: [...NOINDEX_PATHS, '/api/:path*'].map(source => ({
      source, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    })),
    rewrites: [
      { source: '/api/:path*', destination: '/api/index.mjs?apiPath=:path*' },
      { source: '/passport-preview/:slug([a-z0-9][a-z0-9-]{0,30}[a-z0-9]).png', destination: '/api/community.mjs?view=card&slug=:slug' },
      { source: '/passport-sitemap.xml', destination: '/api/community.mjs?view=sitemap' },
      { source: '/players', destination: '/api/community.mjs?view=recent' },
      { source: '/leaderboards', destination: '/api/community.mjs?view=rank' },
      ...paths.filter(path => !['/players', '/leaderboards'].includes(path)).map(source => ({ source, destination: prerenderPaths.has(source) ? prerenderDestination(source) : '/_app.html' })),
      { source: '/id/:slug([A-Za-z0-9][A-Za-z0-9-]{0,30}[A-Za-z0-9])', destination: '/api/community.mjs?view=profile&slug=:slug' },
    ],
  };
}
