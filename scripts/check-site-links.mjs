// Read only the current build, source route catalog and deployment configuration.
// No network, React execution or production data. Run after an existing web build.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import { APP_REGISTERED_STATIC_PATHS, isAppRegisteredDynamicRoute } from '../apps/web/src/core/routing/routeCatalog.js';
import { SITE_ORIGIN } from '../apps/web/src/seo/constants.js';
import { TOPIC_HUB_ROUTES } from '../apps/web/src/seo/programmatic/topicHubRoutes.js';
import { getPrerenderPaths, prerenderDestination } from '../apps/web/src/seo/prerender.js';
import { getAllValidSlugs } from '../apps/web/src/utils/pageLoader.js';
import { NOINDEX_PATHS } from '../apps/web/src/seo/routing.js';
import { communityEnabled } from '../apps/web/src/config/communityRelease.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(root + path,'utf8');
const dist = 'apps/web/dist/';
const files = new Set(readdirSync(root + dist,{recursive:true})
  .filter(f=>statSync(root+dist+f).isFile()).map(f => '/' + f.replaceAll('\\','/')));
const app = read('apps/web/src/App.jsx');
const config = JSON.parse(read('vercel.json'));
const issues = new Map();
let errors = 0;
function note(message, source, fail = true) {
  if (fail) errors++;
  const key = (fail ? 'ERROR ' : 'INFO ') + message;
  if (!issues.has(key)) issues.set(key,new Set());
  issues.get(key).add(source);
}
function unique(list,label) {
  const set = new Set();
  for (const value of list) {
    if(set.has(value)) note('Duplicate '+label,value);
    set.add(value);
  }
  return set;
}
const redirects = new Map(config.redirects.map(r => [r.source,r.destination]));
const rewrites = new Map(config.rewrites.map(r => [r.source,r.destination]));
const noIndexHeaders = new Set(config.headers.filter(rule=>rule.headers.some(header=>
  header.key.toLowerCase()==='x-robots-tag' && /\b(noindex|none)\b/i.test(header.value)
)).map(rule=>rule.source));
unique(config.redirects.map(r=>r.source),'redirect');
unique(config.rewrites.map(r=>r.source),'rewrite');
const patterns = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map(m=>m[1]);
if (!communityEnabled) {
  for (const route of ['/players']) {
    if (!app.includes('communityEnabled && <Route path="'+route+'"') || rewrites.has(route)) note('Unexpected route '+route,'App.jsx');
    if (patterns.includes(route)) patterns.splice(patterns.indexOf(route),1);
  }
}
for (const dynamic of ['/:category/:keyword','/id/:slug']) if (!patterns.includes(dynamic)) note('Missing route '+dynamic,'App.jsx');
const routes = unique([...patterns.filter(s=>s.startsWith('/')&&!s.includes(':')),
  ...(app.includes('TOPIC_HUB_ROUTES.map')?TOPIC_HUB_ROUTES.map(r=>r.path):[])],'React route');
for (const path of APP_REGISTERED_STATIC_PATHS) if (!routes.has(path)) note('Catalog missing from React',path);
for (const path of routes) if (!APP_REGISTERED_STATIC_PATHS.includes(path)) note('React missing from catalog',path);
const slugs = getAllValidSlugs().map(slug => '/'+slug);
const allRoutes = unique([...routes,...slugs],'app destination');
const sitemap = unique([...read(dist+'sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>{
  const url = new URL(m[1]);
  if (url.origin !== SITE_ORIGIN || url.search || url.hash) note('Unexpected sitemap URL',m[1]);
  return url.pathname;
}),'sitemap URL');
const prerender = new Set(getPrerenderPaths());
const html = [...files].filter(f=>f.endsWith('.html') && f!=='/_app.html');
const pages = new Map(), canonicals = new Map(), titles = new Map();
const graph = new Map(), links = [], nofollow = new Set();
for (const file of html) {
  const path = file==='/index.html'?'/':file.slice(0,-5);
  const idSet = new Set(), canonical = [];
  pages.set(path,idSet);
  graph.set(path,new Set());
  const doc = parse(read(dist+file.slice(1)),{sourceCodeLocationInfo:true});
  function walk(node, inHead=false) {
    const a = Object.fromEntries((node.attrs||[]).map(item=>[item.name,item.value]));
    const loc = node.sourceCodeLocation;
    const at = file+':'+loc?.startLine+':'+loc?.startCol;
    if (a.id) {
      if(idSet.has(a.id)) note('Duplicate DOM id #'+a.id,at,false);
      idSet.add(a.id);
    }
    if (node.tagName==='title' && inHead) {
      const title = node.childNodes.map(c=>c.value).join('');
      if(titles.has(title)) note('Same page title as '+titles.get(title),at,false);
      titles.set(title,path);
    }
    if (node.tagName==='link' && a.rel?.split(/\s+/).includes('canonical')) {
      canonical.push(a.href);
      if (!inHead) note('Canonical outside head',at);
      if (a.href !== SITE_ORIGIN+path) note('Unexpected canonical '+a.href,at);
      if(canonicals.has(a.href)) note('Duplicate canonical from '+canonicals.get(a.href),at);
      canonicals.set(a.href,path);
    }
    if(node.tagName==='meta' && /^(robots|googlebot)$/i.test(a.name) && /\b(noindex|none)\b/i.test(a.content)) note('Blocked by meta tag',at);
    if(node.tagName==='meta' && /^(robots|googlebot)$/i.test(a.name) && /\b(nofollow|none)\b/i.test(a.content)) nofollow.add(path);
    if(node.tagName==='a' && a.href !== undefined) {
      try {
        const url = new URL(a.href,SITE_ORIGIN+path);
        if(['http:','https:'].includes(url.protocol) && url.hostname.replace(/^www\./,'')===new URL(SITE_ORIGIN).hostname.replace(/^www\./,'')) {
          if(url.origin!==SITE_ORIGIN) note('Alternate origin '+url.origin,at,false);
          links.push({path,url,at,follow:!a.rel?.includes('nofollow')});
        }
      } catch { note('Invalid href '+a.href,at); }
    }
    for(const child of node.childNodes||[]) walk(child,inHead || node.tagName==='head');
  }
  walk(doc);
  if(canonical.length!==1) note('Canonical count '+canonical.length,file);
  if(!sitemap.has(path)) note('Static HTML outside sitemap',file);
  if(!prerender.has(path)) note('Unexpected HTML',file);
}
for(const path of allRoutes) {
  if(path==='/'||path==='/404'||redirects.has(path)) continue;
  const to = rewrites.get(path);
  if(!to || (!to.startsWith('/api/') && !files.has(to))) note('Missing delivery target '+to,path);
  if(!sitemap.has(path) && !NOINDEX_PATHS.includes(path) && !to?.startsWith('/api/')) note('App route not in sitemap',path);
}
for(const path of prerender) {
  if(!pages.has(path)) note('Missing prerendered HTML',path);
  if(path!=='/' && rewrites.get(path)!==prerenderDestination(path)) note('Incorrect static rewrite',path);
}
for(const path of sitemap) {
  if(!allRoutes.has(path)||redirects.has(path)||NOINDEX_PATHS.includes(path)||noIndexHeaders.has(path)) note('Noncanonical sitemap entry',path);
  if(!pages.has(path)) note('No standalone HTML in sitemap, target '+rewrites.get(path),path,false);
}
for (const {path,url,at,follow} of links) {
  let dest=url.pathname;
  if(dest!=='/' && dest.endsWith('/')) { note('Trailing slash '+dest,at,false); dest=dest.slice(0,-1); }
  if(redirects.has(dest)) {
    note('Redirect '+dest+' -> '+redirects.get(dest),at,false);
    dest=redirects.get(dest);
  }
  if(dest==='/404'||(!allRoutes.has(dest)&&!files.has(dest)&&!isAppRegisteredDynamicRoute(dest.toLowerCase()))) {
    note('Unknown destination '+dest,at); continue;
  }
  if(follow && !nofollow.has(path)) graph.get(path).add(dest);
  if(url.hash && pages.has(dest)) {
    try {
      const id=decodeURIComponent(url.hash.slice(1));
      if(!pages.get(dest).has(id) && id!=='top' && !id.startsWith(':~:text=')) note('Missing static anchor '+dest+url.hash,at,false);
    } catch { note('Malformed fragment',at); }
  }
}
const seen = new Set(['/']);
for(const path of seen) for(const target of graph.get(path)||[]) seen.add(target);
for(const path of sitemap) if(!seen.has(path)) note('No static followable path from home',path,false);
console.log({html:pages.size,sitemap:sitemap.size,app:allRoutes.size,canonical:canonicals.size,internalLinks:links.length,
  reachable:[...sitemap].filter(p=>seen.has(p)).length,errors});
for(const [message,sources] of issues) {
  console.log(message,'('+sources.size+')', [...sources].slice(0,process.argv.includes('--all')?undefined:4).join(', '));
}
if(errors)process.exitCode=1;
