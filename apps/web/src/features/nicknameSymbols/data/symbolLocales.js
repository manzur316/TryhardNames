import { toolLabels } from '../../toolLabels.js';
import en from './symbolsEn.js';
import ptBR from './symbolsPtBR.js';
import es from './symbolsEs.js';
import fr from './symbolsFr.js';
import de from './symbolsDe.js';
import it from './symbolsIt.js';
import tr from './symbolsTr.js';
import id from './symbolsId.js';
import pl from './symbolsPl.js';

const translations = { en, 'pt-BR': ptBR, es, fr, de, it, tr, id, pl };
const locales = Object.fromEntries(Object.entries(translations).map(([lang, text]) => {
  const { copy, copied, stylish } = toolLabels[lang];
  return [lang, { ...text, copy, copied, stylish }];
}));

export function symbolLocale(lang) {
  return locales[lang] ?? locales.en;
}

export function copyAction(copy, label) {
  return copy.action ? copy.action(label) : copy.copy + ' ' + label;
}

const groups = {
  crown: '♔♕♚♛',
  bracket: '「」『』【】〖〗《》〔〕〘〙⟨⟩',
  star: '★☆✦✧✪✶⋆✵✨',
  heart: '♡♥❤',
  flower: '❀✿❁✾❃✽✻❋✤⚜',
  separator: '─━│┆‧・•◦⸻',
};

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replaceAll('œ', 'oe').replaceAll('ı', 'i').replaceAll('ł', 'l').replaceAll('ß', 'ss');
}

export function searchSymbols(glyphs, query, lang) {
  const copy = symbolLocale(lang);
  const fold = copy === locales.en ? text => text.toLowerCase() : normalize;
  const term = fold(query.trim());
  if (!term) return glyphs;
  const key = Object.keys(copy.aliases).find(group => copy.aliases[group].some(word => fold(word) === term));
  const matches = copy === locales.en && key === 'star' ? '★☆✦✧✪' : groups[key];
  return glyphs.filter(({ char, label }) =>
    char.includes(term) || fold(copy.glyphNames?.[char] ?? label).includes(term) || matches?.includes(char));
}
