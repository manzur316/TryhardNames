import { readFile, writeFile } from 'node:fs/promises';
import { getSeoRouting } from '../src/seo/routing.js';
import { communityEnabled } from '../src/config/communityRelease.js';
import { SITE_ORIGIN } from '../src/seo/constants.js';

const target = new URL('../../../vercel.json', import.meta.url);
const current = JSON.parse(await readFile(target, 'utf8'));
const files = 'apps/api/src/integrations/{steam/openidWorker.js,roblox/supabase-root-2021.crt}';
const expected = { ...current, ...getSeoRouting(), functions: {
  ...current.functions,
  'api/index.mjs': {
    ...current.functions['api/index.mjs'],
    includeFiles: communityEnabled
      ? '{apps/api/src/integrations/steam/openidWorker.js,apps/api/src/integrations/roblox/supabase-root-2021.crt,apps/web/dist/_app.html,apps/web/src/community/horizon.webp,node_modules/@fontsource/rajdhani/files/rajdhani-latin-700-normal.woff}'
      : files,
  }
} };
const output = JSON.stringify(expected, null, 2) + '\n';
const robotsPath = new URL('../public/robots.txt', import.meta.url);
const previous = (await readFile(robotsPath, 'utf8')).replaceAll('\r\n','\n');
const sitemap = 'Sitemap: ' + SITE_ORIGIN + '/passport-sitemap.xml';
const robots = previous.split('\n').filter(line => line !== sitemap).join('\n').trimEnd()
  + (communityEnabled ? '\n' + sitemap : '') + '\n';
if (process.argv.includes('--check')) {
  if (robots !== previous || JSON.stringify(current) !== JSON.stringify(expected)) {
    console.error('SEO routes are stale. Run node apps/web/scripts/generate-seo-routing.js before deploying.');
    process.exitCode = 1;
  }
} else {
  await writeFile(target, output);
  if (robots !== previous) await writeFile(robotsPath, robots);
  console.log('Updated Vercel SEO redirects, noindex headers and registered route rewrites.');
}
