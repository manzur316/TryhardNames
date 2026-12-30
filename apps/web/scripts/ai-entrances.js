import { getPrerenderPaths } from '../src/seo/prerender.js';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import process from 'node:process';

/**
 * Offline only: one GA4 sessions report grouped by landingPage (no query)
 * and sessionSource (referral host or utm_source), never individual page views.
 * analyticsStorage must be independently confirmed for the entire row, not
 * inferred from a GA4 count, a cookie or the tag's regional defaults.
 */
export function summarizeAiEntrances(rows) {
  const sources = new Map([
    ['chatgpt', 'chatgpt'], ['chatgpt.com', 'chatgpt'], ['chat.openai.com', 'chatgpt'],
    ['claude', 'claude'], ['claude.ai', 'claude'],
    ['gemini', 'gemini'], ['gemini.google.com', 'gemini'],
    ['copilot', 'copilot'], ['copilot.microsoft.com', 'copilot'],
    ['perplexity', 'perplexity'], ['perplexity.ai', 'perplexity'], ['www.perplexity.ai', 'perplexity'],
  ]);
  const publicPaths = new Set(getPrerenderPaths());
  // The anonymous guide shares its path with the owner's workspace.
  publicPaths.delete('/gaming-passport');

  const totals = {};
  for (const row of rows) {
    if (row?.analyticsStorage !== 'granted' || !publicPaths.has(row.landingPage)) continue;
    if (typeof row.sessionSource !== 'string' || !Number.isSafeInteger(row.sessions) || row.sessions <= 0) continue;
    const provider = sources.get(row.sessionSource.toLowerCase());
    if (provider) totals[provider] = (totals[provider] ?? 0) + row.sessions;
  }
  return totals;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const input = process.argv[2];
  if (!input) throw new Error('Pass a local JSON file of consented, aggregate session counts');
  let rows;
  try {
    rows = JSON.parse(readFileSync(input, 'utf8'));
  } catch {
    throw new Error('Cannot read aggregate sessions JSON');
  }
  if (!Array.isArray(rows)) throw new Error('Expected a JSON array of session totals');
  const totals = summarizeAiEntrances(rows);
  if (!Object.keys(totals).length) console.warn('No eligible rows; this does not imply zero AI traffic.');
  console.log(JSON.stringify(totals, null, 2));
}
