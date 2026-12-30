import { normalizePath } from './paths.js';

export const languages = {
  en: { name: 'English', locale: 'en_US', label: 'Language' },
  fr: { name: 'Français', locale: 'fr_FR', label: 'Langue' },
  de: { name: 'Deutsch', locale: 'de_DE', label: 'Sprache' },
  es: { name: 'Español', locale: 'es_ES', label: 'Idioma' },
  'pt-BR': { name: 'Português (BR)', locale: 'pt_BR', label: 'Idioma' },
  it: { name: 'Italiano', locale: 'it_IT', label: 'Lingua' },
  tr: { name: 'Türkçe', locale: 'tr_TR', label: 'Dil' },
  id: { name: 'Bahasa Indonesia', locale: 'id_ID', label: 'Bahasa' },
  pl: { name: 'Polski', locale: 'pl_PL', label: 'Język' },
};

// Only group pages that offer the same tool and search intent.
const originals = {
  home: '/',
  fortnite: '/fortnite/tryhard',
  'roblox-rivals': '/roblox/rivals',
  valorant: '/valorant/sweaty',
  'free-fire': '/free-fire-tryhard-names',
  roblox: '/roblox-names',
  stylish: '/stylish-text-generator',
  symbols: '/nickname-symbols',
};

const slugs = {
  fr: { stylish: 'texte-stylise', symbols: 'symboles' },
  de: { stylish: 'schriftgenerator', symbols: 'symbole' },
  es: { stylish: 'letras-bonitas', symbols: 'simbolos' },
  'pt-BR': { stylish: 'letras-estilizadas', symbols: 'simbolos' },
  it: { stylish: 'scritte-particolari', symbols: 'simboli' },
  tr: { stylish: 'sekilli-yazi', symbols: 'semboller' },
  id: { stylish: 'font-keren', symbols: 'simbol' },
  pl: { stylish: 'generator-czcionek', symbols: 'symbole' },
};

export function localizedPath(lang, key) {
  if (lang === 'en') return originals[key];
  // /id/:slug belongs to public Gaming Passport profiles.
  const root = lang === 'id' ? '/id-id' : '/' + lang.toLowerCase();
  return key === 'home' ? root : root + '/' + (slugs[lang][key] ?? key);
}

const routes = Object.keys(originals).flatMap(key => {
  const paths = Object.fromEntries(Object.keys(languages).map(lang => [lang, localizedPath(lang, key)]));
  return Object.entries(paths).map(([lang, path]) => ({ key, lang, path, paths }));
});

const byPath = new Map(routes.map(route => [route.path, route]));
export const localeForPath = path => byPath.get(normalizePath(path));
export const localizedRoutes = routes.filter(route => route.lang !== 'en');
