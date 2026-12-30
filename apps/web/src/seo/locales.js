import { normalizePath } from './paths.js';

export const languages = {
  en: { name: 'English', locale: 'en_US', label: 'Language' },
  fr: { name: 'Français', locale: 'fr_FR', label: 'Langue' },
  de: { name: 'Deutsch', locale: 'de_DE', label: 'Sprache' },
  es: { name: 'Español', locale: 'es_ES', label: 'Idioma' },
};

// Only group pages that offer the same tool and search intent.
const originals = {
  home: '/',
  fortnite: '/fortnite/tryhard',
  'roblox-rivals': '/roblox/rivals',
  valorant: '/valorant/sweaty',
};

const routes = Object.entries(originals).flatMap(([key, original]) => {
  const paths = { en: original };
  for (const lang of Object.keys(languages)) {
    if (lang === 'en') continue;
    paths[lang] = '/' + lang + (key === 'home' ? '' : '/' + key);
  }
  return Object.entries(paths).map(([lang, path]) => ({ key, lang, path, paths }));
});

const byPath = new Map(routes.map(route => [route.path, route]));
export const localeForPath = path => byPath.get(normalizePath(path));
export const localizedRoutes = routes.filter(route => route.lang !== 'en');
