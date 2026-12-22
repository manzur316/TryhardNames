import { createRequire } from 'node:module';
import opentype from 'opentype.js';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const font = opentype.loadSync(require.resolve('@fontsource/rajdhani/files/rajdhani-latin-700-normal.woff'));

// Only numeric glyph paths enter the SVG. No user-supplied markup, remote assets or system fonts.
function line(value, x, y, size, color, width = 1020) {
  const scale = Math.min(1, width / Math.max(1, font.getAdvanceWidth(value, size)));
  const glyphs = font.getPath(value, x, y, size * scale).toPathData(2);
  return '<path fill="' + color + '" d="' + glyphs + '"/>';
}

export async function passportCard(profile) {
  const handle = '@' + profile.slug;
  const alias = profile.alias && Array.from(profile.alias).every(c => font.charToGlyphIndex(c))
    ? profile.alias : profile.slug;
  const count = Number(profile.platforms);
  const label = count + (count === 1 ? ' VERIFIED PLATFORM' : ' VERIFIED PLATFORMS');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
      <linearGradient id="bg" x2="1" y2="1"><stop stop-color="#090d19"/><stop offset="1" stop-color="#231c46"/></linearGradient>
      <linearGradient id="neon"><stop stop-color="#58f5de"/><stop offset="1" stop-color="#a383ff"/></linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <path d="M680 630L1120 0h80v630Z" fill="#7654ce" opacity=".12"/>
    <path d="M800 630L1240 0M860 630L1300 0M920 630L1360 0" stroke="#9376ef" stroke-width="2" opacity=".28"/>
    <rect x="40" y="40" width="1120" height="550" rx="26" fill="none" stroke="#554a7a"/>
    <path d="M90 109l18 -10 18 10v14q0 16 -18 25 -18 -9 -18 -25Z M99 121l7 7 11 -13" fill="none" stroke="#64efd6" stroke-width="4"/>
    ${line('GAMING PASSPORT',145,135,34,'#70f6df')}
    ${line('TryhardNames',866,135,42,'#ede9ff',244)}
    ${line(alias,87,320,112,'#ffffff')}
    ${line(handle,92,395,48,'#c7bafa')}
    <rect x="92" y="459" width="1016" height="3" fill="url(#neon)"/>
    ${line(label,92,535,35,'#70f6df')}
    ${line('TRYHARDNAMES.COM',830,535,30,'#c7bafa',278)}
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}
