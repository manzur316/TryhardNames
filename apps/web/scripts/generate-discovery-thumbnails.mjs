import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { AVATAR_FRAME_OPTIONS } from '../src/gaming-passport/data/avatarFrames.js';

const root = new URL('../public/', import.meta.url);
const output = new URL('passport/discovery/', root);
await mkdir(output, { recursive: true });
async function thumb(src, name, width) {
  await sharp(fileURLToPath(new URL(src, root)))
    .resize({ width, withoutEnlargement: true }).webp({ quality: 80 })
    .toFile(fileURLToPath(new URL(name + '.webp', output)));
}
for (const provider of ['osu', 'steam', 'roblox', 'bungie']) {
  await thumb('passport/game-badges/' + provider + (provider === 'osu' ? '.webp' : '.png'), 'game-badges-' + provider, 72);
}
for (const frame of AVATAR_FRAME_OPTIONS.filter(frame => frame.src)) {
  await thumb(frame.src.slice(1), 'frame-' + frame.id, 208);
}
await thumb('passport/passport-citadel-v2.webp', 'citadel', 800);
