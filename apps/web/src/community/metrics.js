import { getSupabaseRuntime } from '@/lib/supabase/client.js';

const events = new Set(['visit','referral','directory_visit','editor_open','copy','download','share','empty_search']);
const marker = 'tn-passport-referral';
export async function recordEvent(event) {
  if (!events.has(event) || typeof window === 'undefined' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  try {
    if (event === 'referral') sessionStorage.setItem(marker, String(Date.now()));
    if (event === 'editor_open') {
      const visit = Number(sessionStorage.getItem(marker));
      if (!visit || Date.now() - visit > 1800000 || visit > Date.now()) return;
    }
    const { client } = await getSupabaseRuntime();
    const result = await client?.rpc('passport_event', { event_name: event });
    if (event === 'editor_open' && result && !result.error) sessionStorage.removeItem(marker);
  } catch { /* Measurement is optional, including when session storage is unavailable. */ }
}
