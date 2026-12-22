import { sampleNames } from '../../utils/nameGenerator.js';

// A deterministic example for the static HTML. The client draws on first mount.
export const firstPick = { base: 'VenomFatal', digits: '27', symbol: '✨' };
const marks = ['✨', '✦', '★', '⚡', '◆', '✧', '♛', '✩'];

// Reserve room for wide capitals, the slanted edges and both emoji glyphs.
export function outputFit(letters, symbols) {
  const wide = letters.match(/[WMwm]/g)?.length || 0;
  return 100 / (letters.length * .92 + wide * .36 + (symbols ? 3.15 : .65)) + 'cqi';
}

export function formatPick({ base, digits, symbol }, numbers, symbols) {
  const mark = symbols ? symbol : '';
  return mark + base + (numbers ? digits : '') + mark;
}

export function drawPicks(batch, current, filters = {}, recent = []) {
  const count = batch ? 10 : 1;
  const exclude = current ? [current, ...recent] : recent;
  let names = sampleNames(count, { ...filters, exclude });
  if (names.length < count && recent.length) {
    names = sampleNames(count, { ...filters, exclude: current ? [current] : [] });
  }
  return names.map(base => ({
    base,
    digits: String(10 + Math.floor(Math.random() * 90)),
    symbol: marks[Math.floor(Math.random() * marks.length)],
  }));
}
