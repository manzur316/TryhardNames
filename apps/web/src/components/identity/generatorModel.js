import { generateSingleName, generateMultipleNames } from '../../utils/nameGenerator.js';

// Match the first paint of the static home page and the interactive app.
export const firstPick = { base: 'VenomFatal', digits: '27', symbol: '✨' };

export function formatPick({ base, digits, symbol }, numbers, symbols) {
  const mark = symbols ? symbol : '';
  return mark + base + (numbers ? digits : '') + mark;
}

export function drawPicks(batch, current) {
  // Switches change the visible result in place. Reserve digits and symbols on
  // each draw so toggling either setting never discards the chosen base name.
  const options = { addNumbers: true, addSymbols: true };
  const selected = batch ? generateMultipleNames(10, options) : [generateSingleName(options)];
  const seen = new Set([current]);
  return selected.map(value => {
    let base = value.replace(/[^a-z]/gi, '');
    while (seen.has(base)) base = generateSingleName();
    seen.add(base);
    return {
      base,
      digits: value.replace(/\D/g, '') || String(10 + Math.floor(Math.random() * 90)),
      symbol: value.match(/^[^a-z0-9]+|[^a-z0-9]+$/i)?.[0] || '✨',
    };
  });
}
