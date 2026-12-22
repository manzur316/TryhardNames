import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { parse } from 'yaml';

const root = new URL('../../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const instructions = await read('AGENTS.md');
const skills = ['art-direction','image-generation','gaming-ui','badge-designer','profile-cards','animations','visual-qa','design-system'];
for (const id of skills) {
  const name = 'tryhard-' + id;
  const folder = '.agents/skills/' + name + '/';
  const skill = await read(folder + 'SKILL.md');
  const meta = parse(skill.split(/^---\s*$/m)[1]);
  assert.equal(meta.name, name);
  assert.ok(meta.description.length > 40 && instructions.includes(name), name);
  const ui = parse(await read(folder + 'agents/openai.yaml')).interface;
  assert.ok(ui.default_prompt.includes('$' + name) && ui.display_name && ui.short_description, name);
  for (const [,path] of skill.matchAll(/\]\(([^)]+)\)/g)) await access(new URL(folder + path, root));
}
const base = new URL('docs/design/', root);
const html = await read('docs/design/index.html');
for (const [,path] of html.matchAll(/href="([^"]+)"/g)) await access(new URL(path, base));
for (const [width,height] of [[390,844],[768,1024],[1440,900]]) {
  for (const view of ['players','leaderboards','gaming-passport']) {
    const file = 'audit/' + view + '-' + width + '.png';
    const m = await sharp(fileURLToPath(new URL(file, base))).metadata();
    assert.deepEqual([m.width,m.height],[width,height],file);
  }
}
for (const name of ['passport','discovery','diamond']) {
  const art = sharp(fileURLToPath(new URL('concepts/' + name + '.png', base)));
  const m = await art.metadata();
  assert.ok(m.width >= 1024 && m.height >= 720, name);
  if (name === 'diamond') {
    const stats = await art.stats();
    assert.ok(m.hasAlpha && !stats.isOpaque && stats.channels.at(-1).max === 255);
  }
}
execFileSync(process.execPath,['scripts/design/library.mjs','--check'],{cwd:fileURLToPath(root),stdio:'inherit'});
console.log('OK · 8 skills, 9 capturas, 2 bocetos y 1 insignia transparente');
