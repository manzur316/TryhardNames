import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import { communityEnabled } from '../config/communityRelease.js';
import { createGeneratorRecorder, isGeneratorAction } from './generatorMetrics.js';

const events = new Set([
  'visit','referral','directory_visit','editor_open','copy','download','share','empty_search',
  'home_passport_seen','home_passport_open','home_alias_used','home_players_open','nav_passport_open',
]);
const marker = 'tn-passport-referral';
export function allowsMeasurement() {
  return communityEnabled && typeof window !== 'undefined' && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
}
async function send(event) {
  const { client } = await getSupabaseRuntime();
  if (!client || !allowsMeasurement()) return false;
  const result = await client.rpc('passport_event', { event_name: event });
  return Boolean(result && !result.error);
}
const recordGenerator = createGeneratorRecorder(send);

export async function recordEvent(event) {
  if (!allowsMeasurement()) return;
  if (isGeneratorAction(event)) return recordGenerator(event);
  if (!events.has(event)) return;
  try {
    if (event === 'referral') sessionStorage.setItem(marker, String(Date.now()));
    if (event === 'editor_open') {
      const visit = Number(sessionStorage.getItem(marker));
      if (!visit || Date.now() - visit > 1800000 || visit > Date.now()) return;
    }
    const sent = await send(event);
    if (event === 'editor_open' && sent) sessionStorage.removeItem(marker);
  } catch { /* Measurement is optional, including when session storage is unavailable. */ }
}
