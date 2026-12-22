import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import ProgressPanel from './ProgressPanel.jsx';
import SocialPanel from './SocialPanel.jsx';
import { recordEvent } from './metrics.js';
import { watchProgressDay } from './progressDay.js';
import { readSharingVisibility, watchSharingReturn } from './sharingVisibility.js';
import './community.css';

const ShareStudio = lazy(() => import('./ShareStudio.jsx'));

function OwnerPanel({ passport, onProgress, lastLevel }) {
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState(null);
  const revision = useRef(0);
  const pending = useRef(false);
  const published = passport.status === 'published' && Boolean(passport.slug);
  const { id, updatedAt } = passport;
  const checking = published && review !== null;
  useEffect(() => {
    onProgress(checking ? null : progress);
  }, [checking, progress, onProgress]);

  useEffect(() => {
    if (!published) return;
    return watchSharingReturn(() => setReview({}));
  }, [published]);

  useEffect(() => {
    // Wait for any owner action to settle. A changed owner, new save or second
    // return invalidates the read without replaying the user's action.
    if (!checking || review.failed || !progress || busy || pending.current) return;
    let active = true;
    const version = revision.current;
    const current = () => active && version === revision.current;
    (async () => {
      try {
        const { client } = await getSupabaseRuntime();
        if (!current()) return;
        const next = await readSharingVisibility(client, passport, progress);
        if (!current()) return;
        setProgress(next);
        setReview(null);
      } catch {
        if (current()) setReview({ failed:true });
      }
    })();
    return () => { active = false; };
  }, [checking, review, busy, passport, progress]);

  const act = useCallback(async (action = 'sync', value = '', rollover = false) => {
    const version = ++revision.current;
    pending.current = true;
    setBusy(true);
    try {
      const { client } = await getSupabaseRuntime();
      const { data, error } = await client.rpc('passport_progress_action', { p_id:id, p_action:action, p_value:value });
      if (error || !data || version !== revision.current) throw Error('Progress unavailable');
      if (action === 'hide' && data.shared === false) {
        const hide = previous => previous ? { ...previous, shared:false } : null;
        setError(false);
        setProgress(hide);
        return;
      }
      if (!Number.isSafeInteger(data.xp)) throw Error('Progress unavailable');
      setError(false);
      setProgress(data);
      if (action === 'sync' && !rollover) recordEvent('editor_open');
    } catch (failure) {
      if (version === revision.current) {
        setError(true);
        if (action === 'sync' || action === 'hide') setProgress(null);
      }
      throw failure;
    } finally {
      if (revision.current === version) {
        pending.current = false;
        setBusy(false);
      }
    }
  }, [id]);

  useEffect(() => {
    const requests = revision;
    const sync = () => {
      // The previous public position and its share preview may no longer apply.
      setProgress(null);
      setReview(null);
      onProgress(null);
      act().catch(() => {});
    };
    sync();
    // act handles failures via the existing Retry alert. Never auto-check in.
    const stopWatching = watchProgressDay(() => {
      act('sync', '', true).catch(() => {});
    }, () => pending.current);
    window.addEventListener('passport-discovery-saved',sync);
    return () => {
      stopWatching();
      requests.current++;
      window.removeEventListener('passport-discovery-saved',sync);
    };
  }, [act,updatedAt,published,onProgress]);

  return <div className="tn-community">
    {error && <p role="alert">Could not confirm your progress. <button type="button" disabled={busy} onClick={() => act().catch(()=>{})}>Retry</button></p>}
    {!progress && busy && <p role="status">Loading your progress…</p>}
    {progress && <>
      <ProgressPanel data={checking ? { ...progress, listed:false, shared:false, position:null } : progress}
        owner lastLevel={lastLevel} onAction={busy || checking ? undefined : act}/>
      {checking && (review.failed ? <p role="alert">Could not confirm sharing settings. <button type="button" onClick={() => setReview({})}>Retry</button></p>
        : <p role="status">Checking sharing settings…</p>)}
      {!checking && <div className="tn-sharing">
        <label><input type="checkbox" disabled={busy || (!progress.shared && (!progress.listed || !published))}
          checked={published && progress.shared === true}
          onChange={e => act(e.target.checked ? 'share' : 'hide').catch(()=>{})}/>
          Show my progress and join the XP leaderboards</label>
        <p>{!progress.listed && 'List a public Passport with a visible verified account in Public profile → Discovery first. '}
          Shares your XP, level, badges, title, equipped rewards, recent participation dates and ranked seasons.
          Private game links and verification history stay private. Removing your listing turns this off.</p>
        <details><summary>How XP works</summary><p>Complete each milestone once. Link a verified account to check in daily.
          Three check-ins since Monday earn a weekly bonus. Eight in a calendar month earn a season badge and bonus.
          All dates reset at midnight UTC. A level takes 100 XP. Rank takes more XP at each tier.</p>
          <p>Scout unlocks at 100 XP, Aurora at 250, Eclipse and Collector at 500, and Veteran at 1,500.
          The first 100 verified participants receive Early adopter.</p></details>
        <Link to="/leaderboards?board=season">See season standings ↗</Link>
      </div>}
      {published && !review?.failed && <Suspense fallback={null}><ShareStudio slug={passport.slug} alias={passport.alias} checking={checking}
        progress={progress} position={progress.position} platforms={progress.platforms} onShare={recordEvent}/></Suspense>}
    </>}
    <SocialPanel key={String(progress?.listed)} owner slug={published ? passport.slug : null}/>
  </div>;
}

function VisitorPanel({ passport, progress }) {
  const { search, state } = useLocation();
  const via = new URLSearchParams(search).get('ref') === 'passport' ? 'referral'
    : state?.fromPlayers ? 'directory_visit' : 'visit';
  useEffect(() => { recordEvent(via); },[via,passport.slug]);
  return <div className="tn-community">
    {progress?.shared === true && <ProgressPanel data={progress}/>}
    <SocialPanel slug={passport.slug}/>
  </div>;
}

export default function CommunityPanel(props) {
  return props.owner ? <OwnerPanel {...props}/> : <VisitorPanel {...props}/>;
}
