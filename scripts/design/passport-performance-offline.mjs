// From the repository root after a web build:
// node scripts/design/passport-performance-offline.mjs <playwright-core module URL> before 3
// Use a new label for each run. No server, credentials or external requests.
import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

const [modulePath = 'playwright-core', label = String(Date.now()), sampleCount = '3'] = process.argv.slice(2);
const runs = Number(sampleCount);
assert(/^[a-z0-9_-]{1,60}$/i.test(label), 'Use a short label for a new report');
assert(Number.isInteger(runs) && runs >= 1 && runs <= 20, 'Choose 1 to 20 runs');
const { chromium } = await import(modulePath);
const dist = resolve('apps/web/dist');
const out = resolve('node_modules', 'tn-performance-' + label);
const origin = 'https://offline.invalid';
const routes = [
  { path:'/', document:'index.html', action:'Generate again', ready:'.tn-output-name' },
  { path:'/gaming-passport', document:'gaming-passport.html', action:'Preview', ready:'.gp-workspace #gp-alias' },
];
const viewports = [{width:390,height:844}, {width:1440,height:900}];
const samples = [];
const failures = [];

// Install before any page script. Keep only timings and element types, never text.
function observePage() {
  let lcp, cls = 0, windowStart = 0, previous = 0, sum = 0, clickMs, clickPaintMs;
  const shifts = [];
  const observers = [];
  function observe(type, receive, options = {}) {
    const observer = new PerformanceObserver(list => list.getEntries().forEach(receive));
    observer.observe({type, buffered:true, ...options});
    observers.push(() => observer.takeRecords().forEach(receive));
  }
  observe('largest-contentful-paint', e => {
    lcp = {ms:e.startTime, tag:e.element?.localName ?? null};
  });
  observe('layout-shift', e => {
    if (e.hadRecentInput) return;
    if (!sum || e.startTime - previous >= 1000 || e.startTime - windowStart >= 5000) {
      windowStart = e.startTime;
      sum = 0;
    }
    previous = e.startTime;
    sum += e.value;
    cls = Math.max(cls, sum);
    shifts.push({ms:e.startTime, score:e.value, nodes:e.sources.map(s => s.node?.localName ?? null)});
  });
  observe('event', e => {
    if (e.name === 'click' && e.interactionId) clickMs = e.duration;
  }, {durationThreshold:16});
  window.addEventListener('click', e => {
    requestAnimationFrame(() => setTimeout(() => { clickPaintMs = performance.now() - e.timeStamp; }, 0));
  }, {capture:true, once:true});
  window.snapshot = () => {
    observers.forEach(flush => flush());
    return {lcp, cls, shifts, clickMs:clickMs ?? null, clickPaintMs};
  };
}

async function exercise(browser, route, viewport, iteration) {
  const context = await browser.newContext({viewport, offline:true, serviceWorkers:'block', reducedMotion:'reduce'});
  const paths = [];
  const errors = [];
  let blocked = 0;
  try {
    await context.addInitScript(observePage);
    await context.route('**/*', async handler => {
      const request = handler.request();
      const url = new URL(request.url());
      if (request.method() !== 'GET' || url.origin !== origin) {
        blocked++;
        return handler.abort();
      }
      const path = resolve(dist, request.isNavigationRequest() ? route.document : '.' + decodeURIComponent(url.pathname));
      if (!path.startsWith(dist + sep)) return handler.abort();
      try {
        await handler.fulfill({path});
        paths.push(path);
      } catch {
        errors.push('Missing local asset ' + path.slice(dist.length + 1));
        await handler.abort().catch(() => {});
      }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6500);
    page.on('pageerror', e => errors.push(e.name));
    await page.goto(origin + route.path, {waitUntil:'load'});
    await page.locator('#root:not([data-prerendered]) ' + route.ready).waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    // Give observers a fixed quiet period before the first input closes LCP.
    await page.waitForTimeout(750);
    const initial = await page.evaluate(() => window.snapshot());
    const requests = paths.slice();
    assert(initial.lcp?.ms > 0, 'Missing LCP');
    const previous = route.path === '/' ? await page.locator(route.ready).textContent() : null;
    await page.getByRole('button', {name:route.action, exact:true}).click();
    if (route.path === '/') {
      assert.notEqual(await page.locator(route.ready).textContent(), previous, 'Generator did not change');
    } else {
      await page.locator('.gp-workspace[data-workspace-mode="preview"]').waitFor();
    }
    await page.waitForTimeout(650);
    const after = await page.evaluate(() => window.snapshot());
    assert(Number.isFinite(after.clickPaintMs), 'Missing click diagnostic');
    assert.deepEqual(errors, []);
    return {
      path:route.path, ...viewport, iteration, lcpMs:initial.lcp.ms, lcpTag:initial.lcp.tag,
      initialCls:initial.cls, cls:after.cls, shifts:after.shifts,
      clickToFrameMs:after.clickPaintMs, clickEventMs:after.clickMs,
      requests:requests.map(file => file.slice(dist.length + 1).replaceAll('\\', '/')), blocked, errors,
    };
  } finally { await context.close(); }
}

const median = values => {
  const sorted = values.slice().sort((a,b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
await mkdir(out);
const browser = await chromium.launch({channel:'chrome',headless:true});
const environment = {
  chrome:browser.version(), node:process.version, platform:process.platform, arch:process.arch, runs, viewports,
  conditions:'Desktop headless Chrome, CSS viewport at DPR 1, fresh offline guest context per run, reduced motion, no service workers, no CPU throttling. Built files from dist via route.fulfill. Third parties and API calls blocked. No live backend or field traffic.',
  period:'LCP and initial requests through 750 ms after route and font readiness. CLS through 650 ms after the action, excluding recent user input, largest session window (1 s gap, 5 s maximum).',
  interaction:'One click per load. clickToFrameMs approximates click to timer after the next animation frame. clickEventMs is Event Timing duration when reported (16 ms threshold). Neither measures field INP.',
  size:'Initial requests count local response bodies, including repeated requests. Gzip estimated per file locally after measurement. Excludes headers, external resources and backend traffic.',
};
try {
  for (let iteration = 1; iteration <= runs; iteration++) {
    for (const route of routes) for (const viewport of viewports) {
      try {
        samples.push(await exercise(browser, route, viewport, iteration));
      } catch (error) {
        failures.push({path:route.path, width:viewport.width, iteration, message:error.message.slice(0,220)});
      }
    }
  }
} finally { await browser.close(); }

const sizes = {};
for (const file of new Set(samples.flatMap(s => s.requests))) {
  const bytes = await readFile(resolve(dist,file));
  sizes[file] = {bytes:bytes.length, gzip:gzipSync(bytes).length};
}
for (const s of samples) {
  for (const [type, ext] of Object.entries({js:/\.js$/,css:/\.css$/,all:/.*/})) {
    const files = s.requests.filter(file => ext.test(file));
    s[type + 'Bytes'] = files.reduce((n,file) => n + sizes[file].bytes,0);
    s[type + 'Gzip'] = files.reduce((n,file) => n + sizes[file].gzip,0);
  }
}
const medians = [];
for (const {path,action} of routes) for (const {width} of viewports) {
  const matches = samples.filter(s => s.path === path && s.width === width);
  if (!matches.length) continue;
  const row = {path,width,action,n:matches.length};
  for (const key of ['jsBytes','jsGzip','cssBytes','cssGzip','allBytes','allGzip','lcpMs','initialCls','cls','clickToFrameMs']) {
    row[key] = Number(median(matches.map(s => s[key])).toFixed(5));
  }
  medians.push(row);
}
await writeFile(resolve(out,'report.json'), JSON.stringify({environment, medians, sizes, samples, failures},null,2)+'\n');
console.table(medians);
console.log(out, samples.length, 'successful runs,', failures.length, 'failed');
if (failures.length) {
  console.error(failures.slice(0,2));
  process.exitCode = 1;
}
