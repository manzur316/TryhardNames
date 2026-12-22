import React, { useEffect, useState } from 'react';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';

async function preferences(id, changes) {
  const { client } = await getSupabaseRuntime();
  const { data, error } = await client.rpc('discovery_preferences', { p_id: id, ...changes });
  if (error || !data) throw new Error('Discovery unavailable');
  return data;
}

export default function DiscoverySettings({ id, disabled }) {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    preferences(id).then(data => { if (active) setSettings(data); })
      .catch(() => { if (active) setMessage('Could not load discovery settings. Reopen to retry.'); });
    return () => { active = false; };
  }, [id]);

  async function save(key, value) {
    const next = { ...settings, [key]: value };
    setSaving(true);
    setMessage('Saving…');
    try {
      setSettings(await preferences(id, { p_listed: next.listed, p_searchable: next.searchable }));
      window.dispatchEvent(new Event('passport-discovery-saved'));
      setMessage('Discovery settings saved.');
    } catch {
      setMessage('Could not confirm changes. Reopen to check your settings.');
    } finally {
      setSaving(false);
    }
  }
  return <fieldset className="gp-publication-accounts" disabled={disabled || saving || !settings}>
    <legend>Discovery · saves immediately</legend>
    <label className="gp-publication-consent"><input type="checkbox" checked={!!settings?.listed}
      onChange={e => save('listed', e.target.checked)} />List my public Passport in Players and the verified platforms leaderboard.</label>
    <label className="gp-publication-consent"><input type="checkbox" checked={!!settings?.searchable}
      onChange={e => save('searchable', e.target.checked)} />Allow search engines to index my public profile and include its URL in the public sitemap.</label>
    <p className="text-xs">Requires an alias and a visible verified account. Your editor tracks your private global position history for up to 30 days of recent activity. Switching off your listing clears that history, disables public XP, removes your social connections and closes challenges. A directory listing can show your alias in search results even when your individual page is excluded. Indexing also enables personalized link previews. Making your Passport private resets both choices. Search results may take time to update.</p>
    <span role="status">{message}</span>
  </fieldset>;
}
