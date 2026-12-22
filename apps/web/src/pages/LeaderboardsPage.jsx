import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, BadgeCheck, ChevronLeft, ChevronRight, Crown, Gamepad2, Medal, Search, Trophy, Users, Sparkles } from 'lucide-react';
import { achievement } from '../community/achievements.js';
import { useAuth } from '@/core/hooks/useAuth.js';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import { PUBLIC_PROVIDER_NAMES as platforms } from '@/gaming-passport/data/publicPassportV2.js';
import { resolveProfileBackground } from '@/gaming-passport/data/profileBackgrounds.js';
import { communityMeta } from '@/seo/community.js';
import SeoHead from '@/seo/SeoHead.jsx';
import { archiveInfo, boards, compareRanks, discoveryMode, distinctions, filteredListing, readFilters,
  playerPortrait, pageSize, personalRank, scoreLabel, updateFilters } from './discovery.js';
import { recordEvent } from '@/community/metrics.js';
import './discovery.css';

function usePlayers(filters, user, retry) {
  const { platform, term, page } = filters;
  const mode = discoveryMode(filters);
  const [result, setResult] = useState(null);
  const key = JSON.stringify([mode, term, platform, page, user, retry]);
  useEffect(() => {
    if (mode === 'following' && !user) return;
    let active = true;
    let pending = false;
    let measured = false;
    const load = async () => {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const { client } = await getSupabaseRuntime();
        if (!active) return;
        const { data, error } = await client.rpc('discover_players', {
          mode, term, platform, page_no: page,
        });
        if (!active) return;
        if (error || !Array.isArray(data?.players)) {
          setResult({ key, error: true, limited: error?.code === 'PT429' });
        } else {
          if (!measured && term && data.total === 0 && page === 0) recordEvent('empty_search');
          measured = true;
          setResult({ ...data, key });
        }
      } catch {
        if (active) setResult({ key, error: true });
      } finally { pending = false; }
    };
    const timer = setTimeout(load, term ? 250 : 0);
    const refresh = setInterval(load, 60000);
    document.addEventListener('visibilitychange', load);
    return () => {
      active = false;
      clearTimeout(timer);
      clearInterval(refresh);
      document.removeEventListener('visibilitychange', load);
    };
  }, [key, mode, term, platform, page, user]);
  return result?.key === key ? result : null;
}

function Portrait({ player }) {
  const { src, frame } = playerPortrait(player);
  const [failed, setFailed] = useState(null);
  const tint = [...player.slug].reduce((total, c) => total + c.codePointAt(0), 0) % 360;
  const crop = frame.src ? { width: frame.size + '%', top: frame.top + '%', left: (100-frame.size)/2 + '%' } : {};
  return <span className="dc-portrait" aria-hidden="true" style={{ '--tint': tint }}>
    <span className="dc-face" style={crop}>
      {src && src !== failed ? <img loading="lazy" decoding="async" alt="" referrerPolicy="no-referrer" src={src} onError={() => setFailed(src)} />
        : <span>{Array.from(player.alias || player.slug)[0].toUpperCase()}</span>}
    </span>
    {frame.src && <img className="dc-ornament" loading="lazy" decoding="async" alt="" src={frame.id ? '/passport/discovery/frame-' + frame.id + '.webp' : frame.src}/>}
  </span>;
}

function PlatformList({ player }) {
  return <span className="dc-providers">
    {player.providers.map(id => <span key={id}>
      <img loading="lazy" decoding="async" src={'/passport/discovery/game-badges-' + id + '.webp'} width="21" height="21" alt=""/>
      {platforms[id]}
    </span>)}
  </span>;
}

function Identity({ player }) {
  const { rank, badges } = distinctions(player);
  return <span className="dc-name">
    <strong title={player.alias}><bdi>{player.alias || player.slug}</bdi></strong>
    <span>@{player.slug}</span>
    {(rank || badges.length > 0) && <span className="dc-awards">
      {rank && <span title={'Passport rank · ' + rank}>
        <img src={'/passport/ranks/' + rank + '.small.webp'} width="24" height="24" loading="lazy" alt=""/>
        <span className="sr-only">Passport rank </span>{rank}
      </span>}
      {badges.map(achievement).filter(Boolean).map(({icon,label}) =>
        <span key={label} title={label}><img src={icon} width="24" height="24" loading="lazy" alt={label}/></span>)}
    </span>}
  </span>;
}

function SingleResult({ player, directory, mode, showJoin }) {
  const scene = resolveProfileBackground(player.backgroundId);
  const cover = distinctions(player).background ? '/passport/rewards/background_eclipse.webp' : scene.src;
  const { score, unit } = scoreLabel(mode,player);
  const List = directory ? 'ul' : 'ol';
  const Emblem = player.rank === 1 ? Crown : player.rank === 2 ? Trophy : Medal;
  return <>
    <List className={'dc-single ' + (directory ? 'dc-grid' : 'dc-ranks')}>
      <li>
        <Link className="dc-card dc-spotlight" state={{ fromPlayers: true }} to={'/id/' + player.slug}>
          <img className="dc-scenery" src={cover} alt=""/>
          <Portrait player={player}/>
          <Identity player={player}/>
          <PlatformList player={player}/>
          {!directory && <span className="dc-place" data-podium={player.rank <= 3 ? player.rank : undefined}>
            {player.rank <= 3 && <Emblem aria-hidden="true" size={26}/>}
            <strong>#{player.rank}</strong>
            <span>{score} {unit}</span>
          </span>}
          {directory && !!player.gameTitles?.length && <span className="dc-titles">{player.gameTitles.join(' · ')}</span>}
          <span className="dc-visit">View Passport <ArrowUpRight size={18} aria-hidden="true"/></span>
        </Link>
      </li>
    </List>
    {showJoin && <div className="dc-invite">
      <span>Choose which verified accounts to show in your own Passport.</span>
      <Link to="/gaming-passport">Build your Passport <ArrowUpRight size={16} aria-hidden="true"/></Link>
    </div>}
  </>;
}

function PlayerCard({ player }) {
  const scene = resolveProfileBackground(player.backgroundId);
  const cover = distinctions(player).background ? '/passport/rewards/background_eclipse.webp'
    : scene.id === 'default' ? '/passport/discovery/citadel.webp' : scene.thumbnail;
  return <Link className="dc-card" state={{ fromPlayers: true }} to={'/id/' + player.slug}>
    <img className="dc-cover" loading="lazy" decoding="async" src={cover} alt=""/>
    <ArrowUpRight className="dc-open" size={28} aria-hidden="true"/>
    <Portrait player={player}/>
    <Identity player={player}/>
    <PlatformList player={player}/>
    {!!player.gameTitles?.length && <span className="dc-games" title={player.gameTitles.join(' · ')}>{player.gameTitles.join(' · ')}</span>}
  </Link>;
}

function Standings({ players, mode, me, children }) {
  const [picks, setPicks] = useState([]);
  const outside = me && !players.some(player => player.slug === me.slug);
  const candidates = outside ? [...players, me] : players;
  const selected = picks.map(slug => candidates.find(player => player.slug === slug)).filter(Boolean);
  const single = players.length === 1;
  function toggle(slug) {
    const current = selected.map(p => p.slug);
    if (current.includes(slug)) setPicks(current.filter(id => id !== slug));
    else if (outside && current.includes(me.slug)) setPicks([me.slug, slug]);
    else setPicks([...current.slice(-1), slug]);
  }
  return <>
    {candidates.length > 1 && <div className="dc-comparison">
      <span aria-live="polite">{selected.length === 2 ? compareRanks(...selected)
        : selected.length ? 'Select a second player to compare with @' + selected[0].slug
        : single ? '' : 'Select two players to compare positions.'}</span>
      {outside && !single && <label><input type="checkbox" checked={picks.includes(me.slug)} onChange={() => toggle(me.slug)}/>Use my rank</label>}
      {single ? <button onClick={() => setPicks(selected.length ? [] : [me.slug, players[0].slug])}>{selected.length ? 'Clear' : 'Compare with my rank'}</button>
        : !!selected.length && <button onClick={() => setPicks([])}>Clear</button>}
    </div>}
    {children || <ol className="dc-ranks">
      {players.map(player => {
        const { score, unit } = scoreLabel(mode,player);
        const podium = player.rank <= 3;
        const Emblem = player.rank === 1 ? Crown : player.rank === 2 ? Trophy : Medal;
        return <li key={player.slug} data-place={podium ? player.rank : undefined} className={distinctions(player).background ? 'dc-eclipse' : undefined}>
          <Link state={{ fromPlayers: true }} to={'/id/' + player.slug}>
            <span className="dc-position">{podium && <Emblem size={20} aria-hidden="true"/>}#{player.rank}</span>
            <Portrait player={player}/>
            <Identity player={player}/>
            <PlatformList player={player}/>
            <span className="dc-score"><strong>{score}</strong>{unit}</span>
          </Link>
          {!single && <label><input type="checkbox" checked={picks.includes(player.slug)} onChange={() => toggle(player.slug)} aria-label={'Compare @' + player.slug}/></label>}
        </li>;
      })}
    </ol>}
  </>;
}

const views = [
  ['recent', Users, 'Recent', '/players'],
  ['featured', Sparkles, 'Featured', '/players?tab=featured'],
  ['rank', Trophy, 'Leaderboard', '/leaderboards'],
];

export default function LeaderboardsPage({ directory = false }) {
  const { session } = useAuth();
  const [params, setParams] = useSearchParams();
  const filters = readFilters(directory, params);
  const { query, platform, page, mode, game } = filters;
  const [retry, setRetry] = useState(0);
  const data = usePlayers(filters, session?.user?.id, retry);
  const me = !directory && personalRank(data?.me, session?.user?.id);
  const spotlight = data?.total === 1 && data.players.length === 1 &&
    <SingleResult player={data.players[0]} directory={directory} mode={mode} showJoin={!session?.user && !query && !platform}/>;
  const heading = useRef(null);
  const platformRank = mode === 'platform_rank';
  const board = platformRank ? 'rank' : mode;
  const [label,rules] = boards.get(board) || [];
  const signedOut = mode === 'following' && !session?.user?.id;
  const meta = communityMeta(directory ? 'recent' : 'rank');
  const archive = mode === 'archive' && data && !data.error ? archiveInfo(data) : null;
  const narrowed = !!(query || platform || page || game);
  const reset = mode === 'featured' ? { tab: 'featured' } : !directory && board !== 'rank' ? { board } : {};
  if (filters.season) reset.season = filters.season;
  function update(field, value) {
    setParams(updateFilters(params, field, value), { replace: field === 'q' });
    if (field === 'page') heading.current?.focus();
  }
  return <section className="discovery" aria-labelledby="dc-title">
    <SeoHead {...meta} noIndex={filteredListing(params)} />
    <header className="dc-hero">
      <div className="dc-shell">
        <Link to="/gaming-passport" className="dc-passport"><Gamepad2 size={18}/> Gaming Passport <ArrowUpRight size={16}/></Link>
        <h1 id="dc-title">{directory ? 'Discover Players' : 'Leaderboard'}</h1>
        <div className="dc-filters">
          <label><Search size={21}/>
            <input type="search" aria-label={game ? 'Public Steam game title' : 'Search alias, @handle or public Steam game'} placeholder={game ? 'Shared Steam game title' : 'Search alias, @handle or game'} value={query} maxLength={game ? 100 : 64} onChange={e => update('q', e.target.value)}/>
          </label>
          <button aria-pressed={game} onClick={() => update('search', game ? '' : 'games')} title="Search only publicly shared Steam game titles"><Gamepad2 size={17}/>Games only</button>
          <select aria-label="Platform" value={platform} onChange={e => update('platform', e.target.value)}>
            <option value="">All platforms</option>
            {Object.entries(platforms).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
          {board === 'rank' && platform && <select aria-label="Ranking scope" value={platformRank ? 'platform' : ''} onChange={e => update('scope', e.target.value)}>
            <option value="">Global rank</option><option value="platform">{platforms[platform]} rank</option>
          </select>}
        </div>
        <nav aria-label="Community">
          {views.map(([id, Icon, name, path]) => <Link key={id} to={path} aria-current={(directory ? mode : 'rank') === id ? 'page' : undefined}>
            <Icon size={17} aria-hidden="true"/>{name}
          </Link>)}
        </nav>
      </div>
    </header>
    <div className="dc-shell dc-results">
      <div className="dc-meta">
        {!directory && <select className="dc-board" aria-label="Leaderboard type" value={board} onChange={e => update('board', e.target.value === 'rank' ? '' : e.target.value)}>
          {[...boards].map(([id,[title]]) => <option key={id} value={id}>{title}</option>)}
        </select>}
        {mode === 'archive' && <select className="dc-board dc-season" aria-label="Closed season"
          disabled={!archive?.options.length} value={archive?.selected || ''} onChange={e => update('season', e.target.value)}>
          {!archive?.available && <option value={archive?.selected || ''} disabled>
            {archive?.label || (data?.error ? 'Unavailable' : data ? 'No closed seasons' : 'Loading seasons…')}
          </option>}
          {archive?.options.map(({id,label}) => <option key={id} value={id}>{label}</option>)}
        </select>}
        <h2 tabIndex={-1} ref={heading}><BadgeCheck size={18} aria-hidden="true"/>
          {directory ? (mode === 'featured' ? 'Most verified platforms' : 'Recently listed')
            : board === 'rank' ? (platformRank ? platforms[platform] : 'Global') + ' standings' : archive?.label || label}
          {data && !data.error && (!archive || archive.available) && <span> · {data.total} {data.total === 1 ? 'player' : 'players'}</span>}
        </h2>
        {me && <Link to={'/id/' + me.slug} className="dc-me">Your rank · #{me.rank} ↗</Link>}
        <details>
          <summary>{directory ? 'About listings' : 'Ranking rules'}</summary>
          <p>{directory ? 'Players choose to join from Public profile → Discovery. Featured players share the highest number of distinct public verified platforms. Search includes publicly shared Steam game titles.'
            : rules + ' Ties share a position. Filters preserve positions. XP sharing is voluntary. These are community standings, independent of official game skill.'}</p>
          <Link to="/gaming-passport">Open Gaming Passport ↗</Link>
        </details>
      </div>
      <div role="status" className="sr-only">{signedOut ? 'Sign in required' : !data ? 'Loading players' : data.error ? 'Unable to load players' : data.total + ' results. Page ' + (page + 1)}</div>
      {signedOut ? <p className="dc-notice"><Link to="/sign-in?returnTo=%2Fleaderboards%3Fboard%3Dfollowing">Sign in to see players you follow ↗</Link></p>
        : !data ? <p className="dc-notice">Loading players…</p> : data.error ? <div className="dc-notice" role="alert">
        {data.limited ? 'Too many searches. Try again in a minute.' : 'Players are temporarily unavailable.'}
        <button onClick={() => setRetry(retry+1)}>Retry</button>
      </div> : !data.players.length ? <div className="dc-notice">
        {archive && (!archive.available || !narrowed) ? <><span>{archive.empty}</span>
          <Link to="/leaderboards?board=season">View current standings ↗</Link></>
          : narrowed ? <>No players found.<button onClick={() => setParams(reset)}>Clear filters</button></>
          : !directory && board !== 'rank' ? <>No eligible players yet.<Link to="/gaming-passport">Open Gaming Passport ↗</Link></>
          : <>Be the first to list a verified account.<Link to="/gaming-passport">Open Gaming Passport ↗</Link></>}
      </div> : <>
        {directory ? spotlight || <ul className="dc-grid">{data.players.map(player => <li key={player.slug}><PlayerCard player={player}/></li>)}</ul>
          : <Standings key={JSON.stringify([data.key, data.season, me?.slug, data.players.map(p => p.slug)])}
              players={data.players} mode={mode} me={me}>{spotlight}</Standings>}
        {data.total > pageSize && <nav aria-label="Pages" className="dc-pages">
          <button disabled={!page} onClick={() => update('page', page)}><ChevronLeft size={16}/> Previous</button>
          {page+1} / {Math.ceil(data.total/pageSize)}
          <button disabled={(page+1)*pageSize >= data.total} onClick={() => update('page', page+2)}>Next <ChevronRight size={16}/></button>
        </nav>}
      </>}
    </div>
  </section>;
}
