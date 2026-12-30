import assert from 'node:assert/strict';
import test from 'node:test';
import { summarizeAiEntrances } from '../scripts/ai-entrances.js';

const row = {
  analyticsStorage: 'granted', landingPage: '/', sessionSource: 'chatgpt.com', sessions: 1,
};

test('groups referral hosts and exact utm_source labels into five categories only', () => {
  const rows = [
    ['chat.openai.com', 'ChatGPT', 'chatgpt.com'],
    ['claude.ai', 'Claude'],
    ['gemini.google.com', 'gemini'],
    ['copilot.microsoft.com', 'Copilot'],
    ['www.perplexity.ai', 'perplexity', 'perplexity.ai'],
  ].flatMap(group => group.map(sessionSource => ({ ...row, sessionSource })));
  assert.deepEqual(summarizeAiEntrances(rows), {
    chatgpt: 3, claude: 2, gemini: 2, copilot: 2, perplexity: 3,
  });
});

test('counts sessions on public landings, not page views or repeated evaluations', () => {
  const rows = ['/', '/es', '/fortnite/tryhard', '/roblox-names/cool'].map(landingPage =>
    Object.freeze({ ...row, landingPage, sessions: 2, pageViews: 11 }));
  assert.deepEqual(summarizeAiEntrances(rows), { chatgpt: 8 });
  assert.deepEqual(summarizeAiEntrances(rows), { chatgpt: 8 });
});

test('excludes profiles, shared workspaces, private, unknown and query-bearing paths', () => {
  const paths = [
    '/id/example', '/players', '/leaderboards', '/gaming-passport', '/identity-kit',
    '/account', '/auth/callback', '/sign-in', '/sign-up', '/favorites', '/404',
    '/unknown/path', '/?utm_source=chatgpt', '/es#fragment', undefined,
  ];
  assert.deepEqual(summarizeAiEntrances(paths.map(landingPage => ({ ...row, landingPage }))), {});
});

test('rejects ambiguous sources, arbitrary URLs and deceptive hosts', () => {
  const sources = [
    'google.com', 'bing.com', 'openai.com', 'microsoft.com', '(direct)', '(not set)',
    'chatgpt.com.example', 'notclaude.ai', 'claude.ai@example.org', 'https://perplexity.ai/search',
    'copilot.microsoft.com/path', 'example?utm_source=gemini', '__proto__', null,
  ];
  assert.deepEqual(summarizeAiEntrances(sources.map(sessionSource => ({ ...row, sessionSource }))), {});
});

test('fails closed without positive consent evidence or valid session counts', () => {
  const unconfirmed = ['denied', 'unset', undefined, null, true].map(analyticsStorage => ({ ...row, analyticsStorage }));
  const invalid = [0, -1, 0.5, Infinity, NaN, '1', undefined].map(sessions => ({ ...row, sessions }));
  assert.deepEqual(summarizeAiEntrances([...unconfirmed, ...invalid, null]), {});
});
