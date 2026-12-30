import en from './locales/en.js';
import ptBR from './locales/pt-BR.js';
import es from './locales/es.js';
import fr from './locales/fr.js';
import de from './locales/de.js';
import it from './locales/it.js';
import tr from './locales/tr.js';
import id from './locales/id.js';
import pl from './locales/pl.js';

const locales = { en, 'pt-BR': ptBR, es, fr, de, it, tr, id, pl };

export function stylishCopy(lang) {
  return Object.hasOwn(locales, lang) ? locales[lang] : en;
}

const SEARCH_ALIASES = new Map([
  ['tryhard', 'competitive'], ['tryhard name style', 'competitive'],
  ['tryhard name styles', 'competitive'], ['tryhard stylish name', 'competitive'],
  ['gothic', 'fraktur'],
]);

// Only fold search terms and labels, never the user's text or the converter IDs.
function fold(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replaceAll('ı', 'i').replaceAll('ł', 'l').replaceAll('œ', 'oe').replaceAll('ß', 'ss');
}

export function styleFilter(search, copy) {
  const query = search.trim().toLowerCase().replace(/\s+/g, ' ')
    .replace(/^try hard\b/, 'tryhard').replace(/ fonts?$/, '');
  const term = copy.query ? copy.query(fold(query)) : query;
  const q = SEARCH_ALIASES.get(term) ?? term;
  return style => {
    if (q === 'cursive') return /\bscript\b/i.test(style.name);
    if (!q || style.name.toLowerCase().includes(q) || style.category?.toLowerCase().includes(q)) return true;
    if (copy === en) return false;
    return fold(copy.names[style.id] ?? '').includes(q) || fold(copy.categories[style.category] ?? '').includes(q);
  };
}
