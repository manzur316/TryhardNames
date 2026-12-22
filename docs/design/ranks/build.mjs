import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const awards = process.argv.includes('--achievements');
const here = name => fileURLToPath(new URL((awards ? '../achievements/' : '') + name, import.meta.url));
const base = '../../../apps/web/public/passport/' + (awards ? 'badges/' : 'ranks/');
const ranks = awards ? ['founder','early_adopter','collector','season']
  : ['rookie','bronze','silver','gold','platinum','diamond','master','grandmaster','legend','immortal'];
const sizes = [24,32,48,96,160,192];
const noWrite = process.argv.includes('--check');
const transparent = { r:0, g:0, b:0, alpha:0 };
const dimensions = (max, pad) => ({ width:max-2*pad, height:max-2*pad, fit:'contain', background:transparent });
const produce = async (name, bytes) => {
  if (noWrite) assert.ok((await readFile(here(name))).equals(bytes), name);
  else await writeFile(here(name), bytes);
};
if (!noWrite) await mkdir(here(base), { recursive:true });
const summary = [];
for (const id of ranks) {
  const source = sharp(here('source/' + id + '.png'));
  const { width, height, hasAlpha } = await source.metadata();
  assert.ok(hasAlpha && width >= 1024 && height >= 1024, id);
  const raw = await source.trim({threshold:12}).png().toBuffer();
  const master = await sharp(raw).resize(dimensions(1024,102)).extend({
    top:102, bottom:102, left:102, right:102, background:transparent,
  }).png().toBuffer();
  const record = { id, width, height };
  for (const side of [384,96]) {
    const small = side===96;
    const name = id + (small ? '.small.webp' : '.webp');
    // Emphasize the silhouette at small CSS sizes. Filter out the fine metal grain
    // before resampling, then tighten the edges of the main planes.
    const img = small
      ? sharp(await sharp(raw).resize(dimensions(side,4)).extend({
        top:4,bottom:4,left:4,right:4,background:transparent,
      }).png().toBuffer()).median(3).sharpen({sigma:0.85}).modulate({ saturation:1.08 })
      : sharp(master).resize(side);
    const bytes = await img.webp({ quality:small ? 90 : 86, effort:5, alphaQuality:95 }).toBuffer();
    await produce(base + name, bytes);
    const {data,info} = await sharp(bytes).extractChannel('alpha').raw().toBuffer({resolveWithObject:true});
    assert.equal(info.width,side);
    assert.equal(info.height,side);
    const opaque = data.reduce((count, a) => count + (a>200),0);
    assert.ok(opaque>side*side*0.14 && opaque<side*side*0.90, name);
    for (let n=0;n<side;n++) {
      assert.ok(Math.max(data[n],data[side*(side-1)+n],data[n*side],data[(n+1)*side-1])<5, name);
    }
    record[small?'small':'full'] = bytes.length;
  }
  summary.push(record);
}
console.table(summary);
const manifest = JSON.stringify({ sizes, summary },null,2);
await produce('inventory.js',Buffer.from((awards ? 'const achievements = ' : 'const ranks = ') + manifest + ';\n'));
