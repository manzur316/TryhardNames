import { createRequire } from 'node:module';
import { basename, dirname, join } from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const font = opentype.loadSync(require.resolve('@fontsource/rajdhani/files/rajdhani-latin-700-normal.woff'));
const cwd = process.cwd();
const apps = basename(cwd) === 'api' && basename(dirname(cwd)) === 'apps' ? dirname(cwd) : join(cwd, 'apps');
const horizon = join(apps, 'web', 'src', 'community', 'horizon.webp');
const width = 1200;
const height = 630;
const overlay = content => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${content}</svg>`);

// Only numeric glyph paths enter the SVG. No user-supplied markup, remote assets or system fonts.
function line(value, x, y, size, color, maxWidth) {
  const pixels = Math.min(size, maxWidth / font.getAdvanceWidth(value, 1));
  const glyphs = font.getPath(value, x, y, pixels).toPathData(2);
  return '<path fill="' + color + '" d="' + glyphs + '"/>';
}

// A fixed navigation rose from Share Studio, independent of badges or rank.
function compass() {
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const major = i % 5 === 0;
    return `<path transform="rotate(${i * 6})" d="M0 -144v${major ? 16 : 7}" stroke="#beefff" stroke-width="${major ? 4 : 2}"/>`;
  });
  const points = Array.from({ length: 8 }, (_, i) => {
    const tip = i % 2 === 0 ? 111 : 68;
    return `<g transform="rotate(${i * 45})">
      <path d="M0 0L-17 -41L0 -${tip}Z" fill="#f0fdff"/>
      <path d="M0 0L17 -41L0 -${tip}Z" fill="#4fc9f1"/>
    </g>`;
  });
  return `<g transform="translate(935 253)">
    <circle r="154" fill="#060d29" fill-opacity=".65" stroke="#7be7ff" stroke-width="3"/>
    <circle r="119" fill="none" stroke="#a2ceff" stroke-width="2"/>
    ${ticks.join('')}${points.join('')}
    <path d="M0 -182L9 -154L0 -126L-9 -154ZM182 0L154 9L126 0L154 -9ZM0 182L9 154L0 126L-9 154ZM-182 0L-154 -9L-126 0L-154 9Z" fill="#d1f9ff"/>
  </g>`;
}

// Only the local scenery, compass and brand are shared between requests.
// Never cache a personalized PNG, even when a slug is requested repeatedly.
let background;
function prepareBackground() {
  const frame = overlay(`
    <defs>
      <linearGradient id="shade">
        <stop stop-color="#02091b" stop-opacity=".96"/>
        <stop offset=".56" stop-color="#040b1e" stop-opacity=".79"/>
        <stop offset=".74" stop-color="#060d27" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="trim">
        <stop stop-color="#63eafe"/><stop offset=".52" stop-color="#5d86dc"/><stop offset="1" stop-color="#d097ff"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#shade)"/>
    <rect y="477" width="1200" height="153" fill="#04091e" opacity=".85"/>
    <path d="M26 26H1098L1174 70V604H102L26 560Z" stroke="url(#trim)" stroke-width="2" fill="none"/>
    <rect x="86" y="475" width="1028" height="4" fill="url(#trim)"/>
    <path d="M90 118L114 85H132L108 118ZM115 118L139 85H147L123 118Z" fill="#6ceaff"/>
    ${line('GAMING PASSPORT',164,118,48,'#8ff3ff',465)}
    ${line('TryhardNames.com',724,557,48,'#b2e9ff',386)}
    ${compass()}`);
  return sharp(horizon).resize(width, height).composite([{ input: frame }]).raw().toBuffer({ resolveWithObject: true });
}

// Prefer a nearby word boundary, but preserve unbroken player names too.
function splitName(label, rows) {
  const lines = [];
  let rest = label;
  while (lines.length < rows - 1) {
    const goal = font.getAdvanceWidth(rest, 1) / (rows - lines.length);
    let advance = 0;
    let best = Infinity;
    let split = 1;
    for (let i = 1; i < rest.length; i++) {
      advance += font.getAdvanceWidth(rest[i - 1], 1);
      const score = Math.abs(advance - goal) - (rest[i] === ' ' ? goal * 0.25 : 0);
      if (score < best) { split = i; best = score; }
    }
    lines.push(rest.slice(0, split).trimEnd());
    rest = rest.slice(split).trimStart();
  }
  return [...lines, rest];
}

// Use the public handle if any character is missing from the bundled font.
function identity(alias, slug) {
  const name = typeof alias === 'string' ? alias.trim().normalize('NFC').replace(/\s+/gu, ' ') : '';
  const chars = Array.from(name);
  const label = chars.length > 0 && chars.length <= 64 && chars.every(c => font.charToGlyphIndex(c)) ? name : slug;
  const units = font.getAdvanceWidth(label, 1);
  const rows = units <= 9 ? 1 : units <= 24 ? 2 : 3;
  const lines = splitName(label, rows);
  const maxSize = [150, 92, 60][rows - 1];
  const baselines = [[302], [234, 328], [206, 269, 332]][rows - 1];
  const size = Math.min(maxSize, ...lines.map(text => 655 / font.getAdvanceWidth(text, 1)));
  return lines.map((text, i) => line(text, 86, baselines[i], size, '#ffffff', 655)).join('') +
    line('@' + slug, 90, 410, 62, '#d5c5ff', 655);
}

export async function passportCard(profile) {
  if (profile?.indexable !== true || typeof profile.slug !== 'string' || !/^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$/.test(profile.slug)) {
    throw new Error('Public preview unavailable');
  }
  const count = profile.platforms;
  const verified = Number.isSafeInteger(count) && count > 0;
  const label = verified ? count + (count === 1 ? ' verified platform' : ' verified platforms') : 'Public profile';
  const badge = verified
    ? '<path d="M90 528l20 -10 20 10v14q0 17 -20 27 -20 -10 -20 -27Z M100 541l7 7 13 -14" fill="none" stroke="#70f6df" stroke-width="4"/>'
    : '';
  const text = overlay(identity(profile.alias, profile.slug) + badge +
    line(label, verified ? 150 : 90, 558, 53, verified ? '#88f6dd' : '#b2e9ff', 538));
  background ??= prepareBackground().catch(error => { background = null; throw error; });
  const { data, info } = await background;
  return sharp(data, { raw: info }).composite([{ input: text }]).removeAlpha()
    .png({ adaptiveFiltering: true, compressionLevel: 4 }).toBuffer();
}
