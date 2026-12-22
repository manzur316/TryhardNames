import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import './discovery-settings.css';

async function preferences(client, id, field, value) {
  // A stale tab must not send an old snapshot of the other permission.
  const params = { p_id: id };
  if (field) params['p_' + field] = value;
  const { data, error } = await client.rpc('discovery_preferences', params);
  if (error || typeof data?.listed !== 'boolean' || typeof data?.searchable !== 'boolean'
    || (field && data[field] !== value)) throw new Error('Discovery unavailable');
  return data;
}

function Preferences({ id, disabled }) {
  const label = useId();
  const request = useRef(null);
  const confirmed = useRef(null);
  const listing = useRef(null);
  const keep = useRef(null);
  const [settings, setSettings] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('Checking preferences…');
  const [error, setError] = useState('');

  const update = useCallback(async (field, value) => {
    if (request.current?.field) {
      // A focus event during a write may require a newer read. Never replay a write.
      if (!field) request.current.refresh = true;
      return;
    }
    if (field && (request.current || !confirmed.current)) return;
    const current = { field };
    request.current = current;
    setConfirming(false);
    setBusy(true);
    setError('');
    setMessage(field ? 'Saving…' : 'Checking preferences…');
    try {
      const { client } = await getSupabaseRuntime();
      if (request.current !== current) return;
      let result;
      try {
        result = await preferences(client, id, field, value);
      } catch (err) {
        if (!field || request.current !== current) throw err;
        // The server may have committed before the response was lost.
        setMessage('Checking whether the change was saved…');
        current.refresh = true;
      }
      if (request.current !== current) return;
      if (current.refresh) result = await preferences(client, id);
      if (request.current !== current) return;
      const previous = confirmed.current;
      confirmed.current = result;
      setSettings(result);
      if (field || (previous && previous.listed !== result.listed)) {
        window.dispatchEvent(new Event('passport-discovery-saved'));
      }
      if (field && result[field] !== value) {
        setMessage('');
        setError('Change not applied. The current settings are shown.');
      } else {
        setMessage(field ? 'Discovery settings saved.' : '');
      }
    } catch {
      if (request.current !== current) return;
      setSettings(null);
      setMessage('');
      setError(field ? 'Could not confirm the change. Check again before editing.' : 'Could not load discovery settings.');
    } finally {
      if (request.current === current) {
        request.current = null;
        setBusy(false);
      }
    }
  }, [id]);

  useEffect(() => {
    const refresh = () => { if (!document.hidden) update(); };
    update();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      request.current = null;
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [update]);
  useEffect(() => {
    if (confirming) keep.current?.focus();
  }, [confirming]);

  const locked = disabled || busy || !settings;
  return <fieldset className="gp-publication-accounts gp-discovery" disabled={disabled} aria-busy={busy}>
    <legend>Discovery</legend>
    <p>Each choice saves separately. You need an alias and a visible verified account to appear.</p>
    <label className="gp-publication-consent">
      <input type="checkbox" ref={listing} checked={settings?.listed ?? false} disabled={locked}
        aria-describedby={label + '-players'} onChange={e => {
          if (e.target.checked) return update('listed', true);
          setError('');
          setMessage('');
          setConfirming(true);
          keep.current?.focus();
        }} />
      List my public Passport in Players and the verified platforms leaderboard
    </label>
    <p id={label + '-players'}>Your alias may appear in search results. Only you can see your last 30 days of rank history.</p>
    {confirming && <div className="gp-discovery-confirm" role="group" aria-labelledby={label + '-title'}
      aria-describedby={label + '-effect'}>
      <strong id={label + '-title'}>Leave the directory?</strong>
      <p id={label + '-effect'}>This clears your rank history, disables public XP, removes your follows, followers and alerts, and closes challenges. Your public link and search preference stay unchanged.</p>
      <div>
        <button className="gp-button" type="button" ref={keep}
          onClick={() => { setConfirming(false); listing.current.focus(); }}>Keep listing</button>
        <button className="gp-button" type="button" onClick={() => update('listed', false)}>Remove listing</button>
      </div>
    </div>}
    <label className="gp-publication-consent">
      <input type="checkbox" checked={settings?.searchable ?? false} disabled={locked}
        aria-describedby={label + '-search'} onChange={e => update('searchable', e.target.checked)} />
      Allow search engines to index my public profile
    </label>
    <p id={label + '-search'}>Adds your URL to the public sitemap and enables personalized link previews. Search results may take time to update.</p>
    <p>Making your Passport private resets both choices.</p>
    <span role="status">{message}</span>
    {error && <div role="alert">{error}
      {!settings && <button type="button" className="gp-button" onClick={() => update()}>Retry</button>}
    </div>}
  </fieldset>;
}

export default function DiscoverySettings({ id, disabled }) {
  return id ? <Preferences key={id} id={id} disabled={disabled}/> : null;
}
