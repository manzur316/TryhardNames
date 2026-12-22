import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, ChevronDown, Swords, Users, UserPlus, Shield } from 'lucide-react';
import { useAuth } from '@/core/hooks/useAuth.js';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import { isCanonicalPublicSlug } from '@/gaming-passport/domain/contracts.js';
import { PUBLIC_PROVIDER_NAMES } from '@/gaming-passport/data/publicPassportV2.js';
import { challengeChoices, eventLabels, socialSections, socialError } from './social.js';
import './social.css';

const date = value => new Date(value).toLocaleDateString('en', { month:'short', day:'numeric', year:'numeric' });

function Confirm({ label, warning, onConfirm }) {
  const [open, setOpen] = useState(false);
  return open ? <div className="social-confirm">
    <p>{warning}</p>
    <button onClick={() => { setOpen(false); onConfirm(); }}>Confirm</button>
    <button onClick={() => setOpen(false)}>Cancel</button>
  </div> : <button onClick={() => setOpen(true)}>{label}</button>;
}

function Preferences({ data, act }) {
  return <details className="social-prefs">
    <summary><Shield size={17}/> Privacy & notifications <ChevronDown size={15}/></summary>
    <label><input type="checkbox" checked={data.notify} onChange={e => act('notify', e.target.checked)}/>
      Notify me here about new followers and team challenges. Turning this off clears my inbox.</label>
    <label><input type="checkbox" checked={data.invites} onChange={e => act('invites', e.target.checked)}/>
      Enable challenges with mutual follows. Turning this off closes outstanding challenges.</label>
    <p>Your follower count can appear in community rankings. Only you see your full lists. Removing your listing also removes your social connections.</p>
  </details>;
}

function Dashboard({ data, act, section, page, switchList }) {
  const active = data.joined && data.eligible;
  const hasNext = data.more === true;
  return <>
    {!data.eligible && <p>Publish a verified account and turn on listing in Public profile → Discovery to join.</p>}
    {data.eligible && !data.joined && <div className="social-join">
      <p>Let other members follow you and compare public platforms. Your follower count can appear in rankings. Alerts and challenges start off.</p>
      <button className="social-primary" onClick={() => act('join')}><UserPlus size={17}/> Join community</button>
    </div>}
    {active && <Preferences data={data} act={act}/>}
    <div className="social-tabs" role="group" aria-label="Private community lists">
      {socialSections.map(id => (active || id === 'blocked') && <button key={id}
        aria-pressed={section === id} onClick={() => switchList(id)}>
        {id}{['followers','following'].includes(id) && <strong>{data[id]}</strong>}
        {id === 'inbox' && data.unread > 0 && <strong>{data.unread}</strong>}
      </button>)}
    </div>
    {section === 'inbox' && active && data.unread > 0 && <button onClick={() => act('read')}>Mark all read</button>}
    {(active || section === 'blocked') && <>
      {data.items?.length ? <ul className="social-people">{data.items.map(item =>
        <li key={item.slug + '-' + item.event}>
          <div>
            {section === 'blocked' ? <strong>@{item.slug}</strong> : <Link to={'/id/' + item.slug}><bdi>{item.alias}</bdi> · @{item.slug} ↗</Link>}
            <small>{item.unread && 'New · '}{eventLabels[item.event]} · {date(item.at)}</small>
          </div>
          {section === 'blocked' && <button onClick={() => act('unblock', null, item.slug)}>Unblock</button>}
        </li>)}</ul> : <p>{section === 'inbox' && !data.notify ? 'Alerts are off. Enable them in Privacy & notifications.' : 'Nothing here yet.'}</p>}
      {section === 'blocked' && <p>Only currently listed players appear here. Blocks stay in place if someone leaves.</p>}
      {section === 'challenges' && <p>Open a player’s profile to respond. Both players must follow each other and enable challenges.</p>}
      {(page>0 || hasNext) && <div className="social-actions">
        <button disabled={!page} onClick={() => switchList(section,page-1)}>Previous</button>
        <span>Page {page + 1}</span>
        <button disabled={!hasNext} onClick={() => switchList(section,page+1)}>Next</button>
      </div>}
    </>}
    {data.joined && <Confirm label="Leave community" warning="Leaving removes your follows, followers, alerts and challenges. Blocks remain. Your public listing and search preference stay unchanged."
      onConfirm={() => act('leave')}/>}
  </>;
}

function Challenge({ data, act }) {
  const pair = data.challenge;
  if (!pair && !data.canInvite) return data.mutual
    ? <p>Team challenges require both players to enable invites in their community settings.</p> : null;
  const state = {
    pending: pair?.sent ? 'Invite sent' : 'You have an invitation',
    active: pair?.done ? 'Waiting for your teammate' : 'Ready to play',
    completed: 'Both players confirmed', closed: 'Challenge closed',
  };
  return <div className="social-challenge">
    <strong><Swords size={17}/> Play one match together</strong>
    <p>Play any game together within seven days. Each player confirms once. No XP or official result.</p>
    {pair && <p>{state[pair.state]} · {['completed','closed'].includes(pair.state) ? 'Next invite from' : 'Until'} {date(pair.until)}</p>}
    <div className="social-actions">{challengeChoices(pair,data.canInvite).map(([action,label]) =>
      <button key={action} onClick={() => act(action)}>{label}</button>)}</div>
  </div>;
}

function ProfileActions({ data, act, slug }) {
  if (data.self) return <Link to="/gaming-passport">Manage your community ↗</Link>;
  if (data.blocked) return <button onClick={() => act('unblock')}>Unblock @{slug}</button>;
  if (!data.joined || !data.eligible) return <Link to="/gaming-passport">Join from your Gaming Passport ↗</Link>;
  if (!data.available) return <p>Social features are unavailable for this profile.</p>;
  const shared = data.mine.filter(id => data.theirs.includes(id));
  return <>
    <div className="social-actions">
      <button className="social-primary" onClick={() => act(data.follows ? 'unfollow' : 'follow')}>
        <Users size={16}/>{data.follows ? 'Unfollow' : 'Follow'}
      </button>
      <span>{data.followers} {data.followers === 1 ? 'follower' : 'followers'}{data.mutual && ' · Mutual follow'}</span>
      <Confirm label="Block" warning="End connections and prevent follow requests and challenges in both directions. Public links remain accessible." onConfirm={() => act('block')}/>
    </div>
    <details>
      <summary>Compare public platforms · {shared.length} shared <ChevronDown size={15}/></summary>
      <div className="social-platforms">
        {[['You',data.mine],['@'+slug,data.theirs]].map(([label,providers]) =>
          <div key={label}><strong>{label}</strong>{providers.map(id => <span key={id}>
            <img src={'/passport/discovery/game-badges-' + id + '.webp'} width="24" height="24" alt=""/>{PUBLIC_PROVIDER_NAMES[id]}{shared.includes(id) ? ' · shared' : ''}
          </span>)}</div>)}
      </div>
    </details>
    <Challenge data={data} act={act}/>
  </>;
}

function ConnectedPanel({ slug, owner }) {
  const [section,setSection] = useState('following');
  const [page,setPage] = useState(0);
  const [data,setData] = useState(null);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const generation = useRef(null);
  const pending = useRef(false);
  const target = owner ? '' : slug;

  const load = useCallback(async (action, value, peer, category, index) => {
    const version = Symbol();
    generation.current = version;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const { client } = await getSupabaseRuntime();
      if (version !== generation.current) return;
      const request = (op,who) => client.rpc('community_social', {
        p_action:op, p_slug:who, p_value:value, p_section:category, p_page:index,
      });
      let response = await request(action,peer);
      if (owner && peer && !response.error && version === generation.current) response = await request('inspect','');
      if (response.error || !response.data) throw response.error;
      if (version === generation.current) setData(response.data);
    } catch (err) {
      if (version === generation.current) {
        setData(null);
        setError(socialError(err?.code));
      }
    } finally {
      if (version === generation.current) { pending.current = false; setBusy(false); }
    }
  }, [owner]);

  useEffect(() => {
    const refresh = () => {
      if (!pending.current && !document.hidden) load('inspect',null,target,section,page);
    };
    refresh();
    document.addEventListener('visibilitychange',refresh);
    const timer = setInterval(refresh,60000);
    return () => {
      generation.current = null;
      pending.current = false;
      document.removeEventListener('visibilitychange',refresh);
      clearInterval(timer);
    };
  }, [load,target,section,page]);

  function act(action, value=null, peer=target) {
    if (!pending.current) load(action,value,peer,section,page);
  }
  function switchList(next, index=0) {
    if (next === section && page === index) return;
    setSection(next);
    setPage(index);
    setData(null);
  }

  return <section className="social-panel" aria-label="Passport community" aria-busy={busy}>
    <div className="social-heading">
      <strong><Users size={19}/> Community</strong>
      {owner && data?.unread>0 && <button disabled={busy} onClick={() => switchList('inbox')}><Bell size={16}/> {data.unread} unread</button>}
      {data && <button disabled={busy} onClick={() => act('inspect')}>Refresh</button>}
    </div>
    {error && <div role="alert">{error} <button onClick={() => act('inspect')}>Retry</button></div>}
    {!data && busy && <p role="status">Loading community…</p>}
    {data && <fieldset disabled={busy}>
      <legend className="sr-only">Community settings and actions</legend>
      {owner ? <Dashboard {...{ data,act,section,page,switchList }}/> : <ProfileActions {...{ data,act,slug }}/>}
    </fieldset>}
  </section>;
}

export default function SocialPanel({ slug, owner=false }) {
  const { session } = useAuth();
  if (!owner && !slug) return null;
  if (!session?.user?.id) return owner ? null : <div className="social-panel">
    <Link to={isCanonicalPublicSlug(slug) ? '/sign-in?returnTo=' + encodeURIComponent('/id/' + slug) : '/sign-in'}>
      Sign in to explore community features ↗
    </Link>
  </div>;
  return <ConnectedPanel key={session.user.id+'-'+(owner?'owner-':'')+slug} slug={slug} owner={owner}/>;
}
