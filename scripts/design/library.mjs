import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { AVATAR_FRAME_OPTIONS } from '../../apps/web/src/gaming-passport/data/avatarFrames.js';
import { PROFILE_BACKGROUND_OPTIONS } from '../../apps/web/src/gaming-passport/data/profileBackgrounds.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dir = join(root, 'docs/design/library');
const output = join(dir, 'index.html');
const names = new Map([...AVATAR_FRAME_OPTIONS, ...PROFILE_BACKGROUND_OPTIONS]
  .filter(entry => entry.src).map(entry => [entry.src, entry]));
const paths = execFileSync('git', ['ls-files', '-z', '--', 'apps/web/public/passport/', 'apps/web/public/gaming-passport/', 'apps/web/public/art/'],
  { cwd: root, encoding: 'utf8' }).split('\0').filter(path => /\.(png|webp|avif|gif|jpe?g)$/i.test(path)).sort();

function category(src) {
  if (src.startsWith('/art/')) return 'Inicio';
  if (src.includes('.thumb.')) return 'Miniaturas';
  if (/frames?[-./]/.test(src)) return 'Marcos';
  if (/game-badges|osu-logo/.test(src)) return 'Juegos';
  if (/backgrounds|citadel|cover|rhythm/.test(src)) return 'Fondos';
  if (/avatar/.test(src)) return 'Avatares';
  if (/badges?|ranks?/.test(src)) return 'Insignias';
  if (/cards?/.test(src)) return 'Tarjetas';
  return 'Otros';
}

if (!paths.length) throw new Error('No se encontraron imágenes de Passport en el índice de Git.');
const records = [];
for (const file of paths) {
  const path = join(root, file);
  const src = file.slice('apps/web/public'.length);
  const folder = join(root, 'apps/web/public', src.split('/')[1]);
  if (relative(await realpath(folder), await realpath(path)).startsWith('..')) throw new Error(file);
  const bytes = await readFile(path);
  const { width, height, hasAlpha, pageHeight } = await sharp(bytes).metadata();
  const entry = names.get(src);
  const label = entry?.name ?? src.split('/').pop().split('.')[0].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  records.push({
    src, href: relative(dir, path).split(sep).map(encodeURIComponent).join('/'),
    label, category: category(src), collection: entry?.collection,
    width, height: pageHeight || height, hasAlpha, bytes: bytes.length,
    digest: createHash('sha256').update(bytes).digest('hex').slice(0, 16),
  });
}
const template = await readFile(new URL('./library.template.html', import.meta.url), 'utf8');
const html = template.replace('/*records*/[]', () => JSON.stringify(records, null, 2).replaceAll('<', '\\u003c'));
if (process.argv.includes('--check')) {
  if ((await readFile(output, 'utf8')).replaceAll('\r\n', '\n') !== html.replaceAll('\r\n', '\n')) {
    throw new Error('Catálogo desactualizado. Ejecuta node scripts/design/library.mjs');
  }
} else {
  await mkdir(dir, { recursive: true });
  await writeFile(output, html);
}
console.log(records.length, 'recursos |', records.filter(item => item.bytes >= 1048576).length, 'de 1 MiB o más');
