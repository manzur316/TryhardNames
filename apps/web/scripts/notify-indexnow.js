// Offline by default. After deployment, supply the same INDEXNOW_KEY used at build time
// and explicitly run: node apps/web/scripts/notify-indexnow.js --send /duo-name-generator ...
import process from 'node:process';
import { SITE_ORIGIN } from '../src/seo/constants.js';
import { indexNowKey, indexNowUrls } from './indexnow.js';

const send = process.argv[2] === '--send';
const urlList = indexNowUrls(process.argv.slice(send ? 3 : 2));
if (!send) {
  console.log('Dry run only:', urlList);
} else {
  const key = indexNowKey(process.env.INDEXNOW_KEY);
  if (!key) throw new Error('INDEXNOW_KEY is required to submit');
  const options = { redirect: 'error', signal: AbortSignal.timeout(30000) };
  const proof = await fetch(SITE_ORIGIN + '/' + key + '.txt', options);
  if (!proof.ok || (await proof.text()).trim() !== key) throw new Error('IndexNow verification file is not live');
  for (const url of urlList) {
    const response = await fetch(url, { ...options, method: 'HEAD' });
    if (response.status !== 200 || /noindex/i.test(response.headers.get('x-robots-tag') || '')) {
      throw new Error('URL not ready: ' + url);
    }
  }
  const result = await fetch('https://api.indexnow.org/indexnow', {
    ...options, method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE_ORIGIN).hostname, key, urlList }),
  });
  if (![200, 202].includes(result.status)) throw new Error('IndexNow HTTP ' + result.status);
  console.log(result.status === 202 ? 'Key validation pending' : 'Received', urlList.length);
}
