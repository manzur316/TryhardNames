import React, { useEffect, useId, useRef, useState } from 'react';
import { Award, Check, ChevronDown, Flag, History, LockKeyhole, Target, Trophy } from 'lucide-react';
import { achievement } from './achievements.js';
import './progress-panel.css';

const ranks = ['rookie','bronze','silver','gold','platinum','diamond','master','grandmaster','legend','immortal'];
const actions = new Map([
  ['create', 'Create a Passport'], ['complete', 'Add an alias and bio'], ['publish', 'Publish your Passport'],
  ['verify_steam', 'Verify Steam'], ['verify_osu', 'Verify osu!'], ['verify_roblox', 'Verify Roblox'],
  ['verify_bungie', 'Verify Bungie'], ['check_in', 'Daily check-in'], ['weekly', 'Check in on 3 days this week'], ['season', 'Check in on 8 days this month'],
]);
const rewards = new Map([
  ['title_scout','title'], ['title_veteran','title'], ['frame_aurora','frame'], ['background_eclipse','background'],
  ['title_none','title'], ['frame_none','frame'], ['background_none','background'],
]);
const dateFormat = new Intl.DateTimeFormat('en', { month:'short', day:'numeric', year:'numeric', timeZone:'UTC' });
const number = new Intl.NumberFormat('en');
const rankName = id => id[0].toUpperCase() + id.slice(1);
const validNumber = value => Number.isSafeInteger(value) && value >= 0;
const validDate = value => typeof value === 'string' && Number.isFinite(Date.parse(value));
const seasonId = value => typeof value === 'string' && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value);
const list = value => Array.isArray(value) ? value : [];

function rankArt(id, size) {
  const suffix = size <= 48 ? '.small' : '';
  return <img key={id} src={`/passport/ranks/${id}${suffix}.webp`} width={size} height={size} alt=""
    loading={suffix ? 'lazy' : 'eager'} onError={event => { event.currentTarget.hidden = true; }} />;
}

function RankTrack({ data }) {
  const { xp, minXp, nextXp, nextRank, level, rank } = data;
  const maxed = rank === 'immortal' && nextRank == null && nextXp == null;
  const tracked = ranks.includes(nextRank) && validNumber(minXp) && validNumber(nextXp) && nextXp > minXp && xp >= minXp && xp <= nextXp;
  return <div className="pp-track">
    <div><b>Level <strong>{number.format(level)}</strong></b><span>{number.format(xp)} Passport XP</span></div>
    {tracked && <>
      <progress value={xp - minXp} max={nextXp - minXp} aria-label={'Progress to ' + rankName(nextRank)} />
      <small>{number.format(nextXp - xp)} XP to {rankName(nextRank)}</small>
    </>}
    {maxed && <small>Highest Passport rank</small>}
  </div>;
}

function Collection({ data }) {
  const pins = [...new Set(list(data.badges))].map(achievement).filter(Boolean);
  return <>
    {pins.length > 0 && <ul aria-label="Awarded badges" className="pp-pins">
      {pins.map(({label,icon}) => <li key={label}>
        <img src={icon} loading="lazy" width="36" height="36" alt="" onError={event => { event.currentTarget.hidden = true; }}/>
        {label}
      </li>)}
    </ul>}
    <details className="pp-ladder">
      <summary>Passport rank guide <ChevronDown aria-hidden="true" size={15}/></summary>
      <ol>{ranks.map(id => <li key={id} aria-current={id === data.rank ? 'step' : undefined}>
        {rankArt(id,48)}{rankName(id)}{id === data.rank && <small>Current</small>}
      </li>)}</ol>
      <p>Ranks track participation in TryhardNames. Game skill ratings stay with each platform.</p>
    </details>
  </>;
}

function Rewards({ data, send, disabled }) {
  return <ul className="pp-rewards">
    {list(data.rewards).filter(item => rewards.has(item?.id) && rewards.get(item.id) === item.type).map(({ id, label, type, unlocked }) => {
      const reset = id.endsWith('_none');
      const current = type === 'title' ? data.title : data.cosmetic?.[type];
      const active = reset ? !current || current === id : current === (type === 'title' ? label : id);
      const locked = unlocked !== true;
      return <li key={id}>
        {!reset && type !== 'title' ? <img className={'pp-' + type} src={`/passport/rewards/${id}.webp`} loading="lazy" alt="" width="96" height="48"/>
          : <Award aria-hidden="true" size={24} />}
        <span><small>{type}</small>{label}</span>
        <button type="button" disabled={disabled || locked || active} aria-pressed={active}
          aria-label={(locked ? 'Locked ' : active ? 'Equipped ' : 'Equip ') + label}
          onClick={() => send('equip', id)}>
          {locked ? <><LockKeyhole size={14} aria-hidden="true"/>Locked</> : active ? 'Equipped' : reset ? 'Remove' : 'Equip'}
        </button>
      </li>;
    })}
  </ul>;
}

function Missions({ items, data, send, disabled }) {
  const counts = { weekly: data.weekDays, season: data.seasonDays };
  const goals = { weekly: 3, season: 8 };
  return <>
    <p className="pp-guide">One level every 100 XP. Check in once per UTC day. Weeks start on Monday and seasons begin on the first of each month.</p>
    {data.eligible === false && <p className="pp-guide">Connect a verified game account to check in.</p>}
    <ul className="pp-missions">{items.map(({ key, period, xp, done }) =>
    <li key={key}>
      <span><small>{key === 'season' ? 'Season' : period === 'week' ? 'Weekly' : period === 'day' ? 'Daily' : 'Milestone'}
        {validNumber(counts[key]) && ' · ' + Math.min(counts[key], goals[key]) + ' / ' + goals[key]}
      </small>{actions.get(key)}</span>
      <strong>+{number.format(xp)} XP</strong>
      {done === true ? <span className="pp-done"><Check size={16} aria-hidden="true"/>Done</span>
        : key === 'check_in' ? <button type="button" disabled={disabled || data.eligible === false} onClick={() => send('check_in','')}>Check in</button>
          : <span className="pp-open">Open</span>}
    </li>)}</ul>
  </>;
}

function PositionHistory({ data }) {
  const rows = list(data.positionHistory).filter(item =>
    validNumber(item?.rank) && item.rank > 0 && validNumber(item.platforms) && item.platforms > 0
    && validDate(item.day) && new Date(item.day).toISOString().slice(0, 10) === item.day);
  const [latest, previous] = rows;
  if (!latest || latest.rank !== data.position) return null;
  const change = previous && previous.day < latest.day ? previous.rank - latest.rank : null;
  return <details className="pp-positions">
    <summary><Trophy size={17} aria-hidden="true"/>Global position <strong>#{number.format(latest.rank)}</strong>
      <ChevronDown aria-hidden="true" size={16}/></summary>
    {change !== null && <p className="pp-change" data-trend={change < 0 ? 'down' : 'up'}>
      {change === 0 ? 'Unchanged' : (change > 0 ? 'Up ' : 'Down ') + number.format(Math.abs(change))
        + (Math.abs(change) === 1 ? ' place' : ' places')} since {dateFormat.format(new Date(previous.day))}
    </p>}
    <p className="pp-guide">Only you can see this history. Each entry shows your last synced position that day
      by visible verified platforms. Tied players share a place. Removing your listing clears these entries.</p>
    <ol aria-label="Global positions in the last 30 days, UTC">
      {rows.map(({ day, rank, platforms }) => <li key={day}>
        <span><time dateTime={day}>{dateFormat.format(new Date(day))}</time></span>
        <span>{number.format(platforms)} {platforms === 1 ? 'platform' : 'platforms'}</span>
        <strong>#{number.format(rank)}</strong>
      </li>)}
    </ol>
  </details>;
}

function Experience({ data, owner, onAction, lastLevel: ownerLevel }) {
  const localLevel = useRef(null);
  const lastLevel = ownerLevel ?? localLevel;
  const [award, setAward] = useState(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const label = useId();
  const season = seasonId(data.season?.id) && validNumber(data.season.xp) ? data.season : null;
  const history = list(data.history).filter(row => actions.has(row?.key) && validNumber(row.xp) && validDate(row.at)
    && (owner || ['weekly','season','check_in'].includes(row.key)));
  const archive = list(data.archive).filter(row => seasonId(row?.id) && validNumber(row.xp)
    && (owner || (validNumber(row.rank) && row.rank > 0)));
  const missions = owner ? list(data.missions).filter(row => actions.has(row?.key) && validNumber(row.xp)) : [];
  const showRewards = owner && list(data.rewards).some(row => rewards.has(row?.id));
  const disabled = pending || typeof onAction !== 'function';

  useEffect(() => {
    if (!owner || data.level < 1) return;
    if (lastLevel.current !== null) {
      if (data.level <= lastLevel.current) return;
      setAward(data.level);
    }
    lastLevel.current = data.level;
  }, [data.level, owner, lastLevel]);
  useEffect(() => {
    if (award === null) return;
    const timer = setTimeout(() => setAward(null), 5000);
    return () => clearTimeout(timer);
  }, [award]);

  async function send(action, value) {
    if (disabled || !owner) return;
    setPending(true);
    setMessage('');
    try {
      await onAction(action, value);
      setMessage(action === 'equip' ? 'Selection saved.' : 'Check-in saved.');
    } catch {
      setMessage('Could not confirm this change. Refresh to check your Passport.');
    } finally {
      setPending(false);
    }
  }

  return <section className="pp-progress" aria-labelledby={label}>
    <div className="pp-banner">
      <div className="pp-rank">
        {rankArt(data.rank,136)}
        <div><span id={label}>Passport rank</span><h2>{rankName(data.rank)}</h2>
          {['Scout','Veteran'].includes(data.title) && <p>{data.title}</p>}
        </div>
      </div>
      <RankTrack data={data} />
      {season && <div className="pp-season"><span>Season {season.id}</span><strong>{number.format(season.xp)} XP</strong>
        {validDate(season.endsAt) && <small>Ends {dateFormat.format(new Date(season.endsAt))} UTC</small>}
      </div>}
    </div>
    {owner && <div className="pp-notice" role="status">
      {award !== null && <strong key={award}>Level up! Level {number.format(award)}</strong>}
      {pending ? 'Saving…' : message}
    </div>}
    <Collection data={data} />
    {owner && data.listed === true && <PositionHistory data={data}/>}
    {missions.length > 0 && <details open>
      <summary><Target size={17} aria-hidden="true"/>Missions <span>{missions.filter(m => m.done).length} / {missions.length}</span><ChevronDown aria-hidden="true" size={16}/></summary>
      <Missions items={missions} data={data} send={send} disabled={disabled} />
    </details>}
    {showRewards && <details>
      <summary><Award size={17} aria-hidden="true"/>Rewards <ChevronDown aria-hidden="true" size={16}/></summary>
      <Rewards data={data} send={send} disabled={disabled} />
    </details>}
    {history.length > 0 && <details>
      <summary><History size={17} aria-hidden="true"/>XP history <ChevronDown aria-hidden="true" size={16}/></summary>
      <ol>{history.map(({ key, xp, at },index) => <li key={key + at + index}>
        <span>{actions.get(key)}<small><time dateTime={at}>{dateFormat.format(new Date(at))}</time></small></span>
        <strong>+{number.format(xp)} XP</strong></li>)}</ol>
    </details>}
    {archive.length > 0 && <details>
      <summary><Flag size={17} aria-hidden="true"/>Season archive <ChevronDown aria-hidden="true" size={16}/></summary>
      <ol>{archive.map(({id,xp,rank}) => <li key={id}>
        {validNumber(rank) && rank > 0 ? <>
          <span><a className="pp-archive-link" href={`/leaderboards?board=archive&season=${id}`}
            aria-label={`View standings for season ${id}`}>Season {id} <span aria-hidden="true">→</span></a></span>
          <span>#{number.format(rank)}</span>
        </> : <span>Season {id}</span>}
        <strong>{number.format(xp)} XP</strong>
      </li>)}</ol>
    </details>}
  </section>;
}

export default function ProgressPanel({ data, owner = false, onAction, lastLevel }) {
  if (!data || (!owner && data.shared !== true) || !ranks.includes(data.rank) || !validNumber(data.level) || !validNumber(data.xp)) return null;
  return <Experience key={owner ? 'owner' : 'public'} data={data} owner={owner} onAction={onAction} lastLevel={lastLevel}/>;
}
