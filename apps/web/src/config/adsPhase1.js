import { APP_REGISTERED_STATIC_PATHS } from '../core/routing/routeCatalog.js';
import { getAllProgrammaticSlugs } from '../seo/programmatic/pages.js';

export const ADSENSE_CLIENT = import.meta.env?.ADSENSE_CLIENT || null;
export const COLLECTION_SLOT = '2041887438';

const categories = new Set(getAllProgrammaticSlugs().map(slug => '/' + slug));
const collections = new Set(APP_REGISTERED_STATIC_PATHS.filter(path =>
  /^\/(roblox|gamer)-names(?:\/|$)/.test(path) || path === '/free-fire-tryhard-names'
));

export function allowsCollectionAds(pathname) {
  const path = pathname.replace(/\/+$/, '');
  return collections.has(path) || categories.has(path);
}
