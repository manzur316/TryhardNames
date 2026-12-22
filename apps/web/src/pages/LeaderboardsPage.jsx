import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search, ShieldCheck, Trophy, Users } from 'lucide-react';
import { useAuth } from '@/core/hooks/useAuth.js';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import { PUBLIC_PROVIDER_NAMES } from '@/gaming-passport/data/publicPassportV2.js';
import { communityMeta } from '@/seo/community.js';
import SeoHead from '@/seo/SeoHead.jsx';

const button = 'rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-40';
const pageSize = 24;

export default function LeaderboardsPage({ directory = false }) {
  const mode = directory ? 'recent' : 'rank';
  const { session } = useAuth();
  const [params, setParams] = useSearchParams();
  const query = (params.get('q') || '').slice(0, 64);
  const platform = params.get('platform') || '';
  const page = Math.min(100000, Math.max(0, parseInt(params.get('page'), 10) - 1 || 0));
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState(null);
  const user = session?.user?.id;
  const key = JSON.stringify([mode, query, platform, page, user, retry]);
  const data = result?.key === key ? result : null;
  const meta = communityMeta(mode);
  function update(field, value) {
    const next = new URLSearchParams(params);
    next.delete('page');
    if (value) next.set(field, value);
    else next.delete(field);
    setParams(next, { replace: field === 'q' });
  }

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const { client } = await getSupabaseRuntime();
        const response = await client.rpc('discover_players', {
          mode, term: query.trim().replace(/^@/, ''), platform, page_no: page,
        });
        if (response.error?.code === 'PT429') {
          if (active) setResult({ key, error: true, limited: true });
          return;
        }
        if (response.error || !Array.isArray(response.data?.players)) throw new Error();
        if (active) setResult({ ...response.data, key });
      } catch {
        if (active) setResult({ key, error: true });
      }
    }, query ? 250 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [key, mode, query, platform, page]);

  return <main className="min-h-[75vh] bg-[#080b12] text-slate-100">
    <SeoHead {...meta} noIndex={!!(query || platform || page)} />
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-300">
          <ShieldCheck size={18}/> Gaming Passport
        </div>
        <Link className={button} to="/gaming-passport">My Passport ↗</Link>
      </div>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{directory ? 'Discover Players' : 'Verified Platforms'}</h1>
      <p className="mt-3 max-w-2xl text-slate-400">{meta.description}</p>
      <nav aria-label="Community" className="my-7 flex gap-6 border-b border-white/10">
        {[['/players', Users, 'Recent players'], ['/leaderboards', Trophy, 'Leaderboard']].map(([path, Icon, label]) =>
          <Link key={path} to={path} aria-current={meta.path === path ? 'page' : undefined}
            className={'flex items-center gap-2 border-b-2 pb-3 font-semibold ' + (meta.path === path ? 'border-cyan-300 text-cyan-300' : 'border-transparent text-slate-400')}>
            <Icon size={17}/>{label}
          </Link>)}
      </nav>
      {!directory && <div className="mb-5 flex flex-wrap justify-between gap-2 rounded-xl border border-violet-400/30 bg-violet-400/10 p-4">
        {data?.me ? <Link to={'/id/' + data.me.slug} className="font-bold text-violet-200">Your global rank · #{data.me.rank} ↗</Link>
          : <Link to="/gaming-passport" className="text-violet-200">Join from Public profile → Discovery</Link>}
        <span className="text-sm text-slate-300">One point per visible verified platform. Filters keep global ranks.</span>
      </div>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-3 rounded-lg border border-white/15 bg-white/5 px-4">
          <Search size={18} className="text-slate-400"/>
          <input type="search" aria-label="Find a player" placeholder="Search alias or @handle" className="w-full bg-transparent py-3"
            value={query} maxLength={64} onChange={e => update('q', e.target.value)}/>
        </label>
        <select aria-label="Platform" className="rounded-lg border border-white/15 bg-[#141823] p-3" value={platform}
          onChange={e => update('platform', e.target.value)}>
          <option value="">All platforms</option>
          {Object.entries(PUBLIC_PROVIDER_NAMES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
      <div className="mt-6" aria-live="polite">
        {!data ? <p>Loading players…</p> : data.error ? <div>{data.limited ? 'Too many searches. Try again in a minute.' : 'Players are temporarily unavailable.'} <button className={button} onClick={() => setRetry(retry+1)}>Retry</button></div>
          : !data.players.length ? <div className="rounded-xl border border-dashed border-white/20 p-8 text-center">
            {query || platform || page ? <button className={button} onClick={() => setParams({})}>No results · Clear filters</button>
              : <><h2 className="text-xl font-bold">Be the first to join</h2><p className="my-3 text-slate-400">Publish a verified account, then enable listing in Public profile.</p>
                <Link className="text-cyan-300" to="/gaming-passport">Open Gaming Passport →</Link></>}
          </div> : <>
            <p className="mb-3 text-sm text-slate-400">{data.total} {data.total === 1 ? 'player' : 'players'} · {directory ? 'Recently listed' : 'Global standings'}</p>
            <ol className={directory ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3' : 'grid gap-2'}>
              {data.players.map(player => <li key={player.slug} className="min-w-0">
                <Link to={'/id/' + player.slug} className={'flex h-full items-center gap-3 rounded-xl border border-white/10 bg-gradient-to-br from-[#191d2b] to-[#10141d] p-4 hover:border-cyan-400/60 ' + (directory ? 'flex-wrap' : '')}>
                  {directory ? <span className="grid h-10 w-10 place-items-center rounded-full bg-violet-400/20 font-bold text-violet-200">{Array.from(player.alias || player.slug)[0].toUpperCase()}</span>
                    : <strong className={player.rank <= 3 ? 'text-amber-300' : 'text-slate-400'}>#{player.rank}</strong>}
                  <div className="min-w-0 flex-1"><h2 className="truncate font-bold">{player.alias || player.slug}</h2>
                    <p className="truncate text-sm text-slate-400">@{player.slug}</p></div>
                  <div className={'text-xs text-cyan-200 ' + (directory ? 'order-last w-full' : 'hidden sm:block')}>
                    {player.providers.map(id => PUBLIC_PROVIDER_NAMES[id]).join(' · ')}</div>
                  {!directory && <strong aria-label={player.providers.length + ' platforms'}>{player.providers.length}</strong>}
                  <ArrowUpRight className="text-slate-400" size={16}/>
                </Link>
              </li>)}
            </ol>
            {data.total > pageSize && <div className="mt-5 flex items-center justify-between">
              <button className={button} disabled={!page} onClick={() => update('page', page)}>Previous</button>
              {page+1} / {Math.ceil(data.total/pageSize)}
              <button className={button} disabled={(page+1)*pageSize >= data.total} onClick={() => update('page', page+2)}>Next</button>
            </div>}
          </>}
      </div>
    </div>
  </main>;
}
