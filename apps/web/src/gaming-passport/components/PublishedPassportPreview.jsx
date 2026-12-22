import React, { useEffect, useState } from 'react';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import { getPublicPassportBySlug } from '../data/publicPassportRepository.js';
import PublicPassportProfile from './PublicPassportProfile.jsx';
import { communityEnabled } from '../../config/communityRelease.js';
import { watchSharingReturn } from '../../community/sharingVisibility.js';

export default function PublishedPassportPreview({ slug, updatedAt, dirty }) {
  const [state, setState] = useState({ status: 'loading', passport: null });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let cancelled = false;
    let revision = 0;
    async function refresh() {
      const current = ++revision;
      try {
        const { client } = await getSupabaseRuntime();
        // The owner's editing snapshot may predate a privacy change in another tab.
        const [passport, visibility] = await Promise.all([
          getPublicPassportBySlug(client, slug),
          communityEnabled ? client.rpc('discover_players', { mode: 'profile', term: slug }) : null,
        ]);
        if (cancelled || current !== revision) return;
        const publicData = visibility?.error ? null : visibility?.data;
        const sameProfile = publicData?.slug === slug || (publicData?.indexable === false && publicData.slug == null);
        const progress = sameProfile && publicData.progress?.shared === true ? publicData.progress : null;
        if (passport?.schemaVersion === 2 && passport.slug === slug) setState({ status: 'ready', passport, progress });
        else setState({ status: 'unavailable', passport: null });
      } catch {
        if (!cancelled && current === revision) setState({ status: 'error', passport: null });
      }
    }
    setState({ status: 'loading', passport: null });
    refresh();
    const interval = window.setInterval(() => { if (!document.hidden) refresh(); }, 30000);
    const stop = watchSharingReturn(() => {
      setState({ status: 'loading', passport: null });
      refresh();
    });
    return () => { cancelled = true; window.clearInterval(interval); stop(); };
  }, [slug, updatedAt, retry]);
  return <div className="gp-public-preview">
    <div className="gp-public-preview-note"><strong>Public preview</strong><span>{dirty ? 'Save your edits to update the published profile.' : 'Saved profile and publicly selected accounts'}</span>
      <a href={`/id/${encodeURIComponent(slug)}`} target="_blank" rel="noopener noreferrer">Open public profile</a></div>
    {state.status === 'loading' && <p role="status">Loading public profile...</p>}
    {state.status === 'ready' && <PublicPassportProfile passport={state.passport} progress={state.progress} />}
    {['error', 'unavailable'].includes(state.status) && <div role="status"><p>{state.status === 'error' ? 'Could not load the public preview.' : 'This profile is not currently public.'}</p>
      <button className="gp-button" onClick={() => setRetry(value => value + 1)}>Retry</button></div>}
  </div>;
}
