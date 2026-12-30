import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Link2, RefreshCw, Shield, UserRound, Users } from 'lucide-react';
import SeoHead from '../seo/SeoHead.jsx';
import { faqPageSchema } from '../seo/schema.js';
import { FavoritesContext } from '../contexts/FavoritesContext.jsx';
import { SavePick } from '../components/identity/HeroIdentitySection.jsx';
import { copyTextToClipboard } from '../utils/clipboard.js';
import { useAsyncLock, useTransientKey } from '../utils/interactionState.js';
import { games } from '../utils/nameCatalog.js';
import { clanTag, drawRoster, rosterOptions, teamGames, teamStyles } from '../utils/teamNames.js';
import './teamNames.css';

const guides = {
  duo: {
    title: 'Duo Name Generator',
    seo: 'Matching Duo Name Generator for Friends & Couples',
    description: 'Generate matching duo names for friends or couples. Choose a shared start or ending, limit each username to 8 or 12 letters and copy both names together.',
    intro: 'Compare six pairs of usernames with the same start or ending.',
    heading: 'Duo names you can tell apart in voice chat',
    tip: 'With DawnFrost and DuskFrost, teammates hear Dawn or Dusk first. If you prefer FrostDawn and FrostDusk, shorten them to Dawn and Dusk for quick callouts.',
    faq: [
      { question: 'How can we match a pair if one name is taken?', answer: 'Swap the shared word in both names. If DashFrost is taken, replace Frost with Nova to get DashNova and HoldNova. Check both names in your game before changing either one.' },
      { question: 'What are good short duo names?', answer: 'Try DaySky and NightSky for a minimal pair, or LagBox and PingBox for a funny Fortnite duo. The 8-letter limit applies to each username, not the pair.' },
    ],
  },
  clan: {
    title: 'Clan Name Generator',
    seo: 'Clan Name Generator with Tags (2 to 4 Letters)',
    description: 'Generate clan names with matching tags of 2, 3 or 4 letters. Start with your own word or a game theme, then copy the tag alone or with the clan name.',
    intro: 'Compare six two-word clan names, each with a matching tag.',
    heading: 'How clan tags are formed',
    tip: 'The initials of Frost Relay give you FR. Longer tags add letters from Frost to make FRR or FRRO. You can compare all three lengths without changing the clan names.',
    faq: [
      { question: 'Can we keep our current clan prefix?', answer: 'Yes, as the first word of the name, not as a fixed tag. Use up to 10 letters (A-Z) with no spaces. Ember replaces the game theme and can give you Ember Relay (ER) or Ember Guard (EG).' },
      { question: 'Can we use these clan tags in any game?', answer: 'Not necessarily. The generator does not check availability or reserve tags. Check the length and character rules in your game. If it has a separate tag field, copy just the letters, such as FR.' },
    ],
  },
};

const defaults = { game: 'any', style: 'ranked', short: false, prefix: false, word: '' };

function CopyButton({ text, label }) {
  const { key, trigger } = useTransientKey();
  const { locked, run } = useAsyncLock();
  const Icon = key === 'Copied' ? Check : Copy;
  const description = label || 'Copy ' + text;
  return <button type="button" className={label ? 'team-copy' : 'team-icon'}
    aria-label={key || description} title={key || description} disabled={locked}
    onClick={() => run(async () => {
      const result = await copyTextToClipboard(text, { preventRepeatMs: 0 });
      trigger(result.ok ? 'Copied' : 'Retry');
    })}>
    <Icon size={18} aria-hidden="true" />
    <span className={label || key === 'Retry' ? '' : 'sr-only'} aria-live="polite">{key || description}</span>
  </button>;
}

function TeamResult({ item, mode, size, source, lead = false }) {
  const duo = mode === 'duo';
  const [first, second] = duo ? item : [item, clanTag(item, size)];
  const combined = duo ? first + '\n' + second : '[' + second + '] ' + first;
  const Icon = duo ? UserRound : Users;

  if (!lead) return <li>
    <span><bdi>{first}</bdi> <span className="team-join">{duo ? '+' : '/'}</span> <bdi>{second}</bdi></span>
    <CopyButton text={combined} />
  </li>;

  return <>
    <div className="team-stage" aria-live="polite" aria-atomic="true">
      {[first, second].map((value, i) => <div className="team-player" key={i}>
        <span><Icon size={16} aria-hidden="true"/>{duo ? 'Player ' + (i + 1) : i ? 'Clan tag' : 'Clan name'}</span>
        <bdi className={value.length > 10 ? 'team-long' : ''}>{value}</bdi>
        <div className="team-controls">
          <CopyButton key={value} text={value}/>
          <SavePick name={value} source={source}/>
        </div>
      </div>)}
      {duo ? <Link2 className="team-emblem" aria-hidden="true"/> : <Shield className="team-emblem" aria-hidden="true"/>}
    </div>
    <div className="team-actions">
      <button className="team-generate" type="submit"><RefreshCw size={18} aria-hidden="true"/>
        {duo ? 'New pairs' : 'New clans'}
      </button>
      <CopyButton key={combined} text={combined} label={duo ? 'Copy both' : 'Copy name & tag'}/>
    </div>
  </>;
}

function TeamNameGenerator({ mode }) {
  const duo = mode === 'duo';
  const guide = guides[mode];
  const path = '/' + mode + '-name-generator';
  const source = { sourcePath: path, sourceLabel: guide.title };
  const [filters, setFilters] = useState(defaults);
  const [size, setSize] = useState(3);
  const [items, setItems] = useState(() => {
    const pool = rosterOptions({ mode, ...defaults });
    return Array.from({ length: 6 }, (_, i) => pool[i * (duo ? 9 : 13)]);
  });
  const { syncError } = useContext(FavoritesContext);
  const invalid = !duo && !/^[a-z]{0,10}$/i.test(filters.word);
  function refresh(next) {
    const pool = rosterOptions({ mode, ...next });
    setItems(drawRoster(pool, items[0]));
  }
  function change(update) {
    const next = { ...filters, ...update };
    setFilters(next);
    if (/^[a-z]{0,10}$/i.test(next.word)) refresh(next);
  }

  return <div className="tn-team">
    <SeoHead toolName={guide.title} path={path} title={guide.seo + ' | TryhardNames'} description={guide.description}
      jsonLd={[faqPageSchema(guide.faq)]}/>
    <header><h1>{guide.title}</h1><p>{guide.intro}</p></header>
    <form onSubmit={e => { e.preventDefault(); if (!invalid) refresh(filters); }}>
      <div className="team-filters">
        <label>Game
          <select value={filters.game} disabled={Boolean(filters.word)} onChange={e => change({ game: e.target.value })}>
            <option value="any">Any game</option>
            {teamGames.map(id => <option key={id} value={id}>{games[id]}</option>)}
          </select>
        </label>
        <label>Style
          <select value={filters.style} onChange={e => change({ style: e.target.value })}>
            {Object.entries(teamStyles).map(([id, style]) => <option key={id} value={id}>{style.label}</option>)}
          </select>
        </label>
        {duo ? <>
          <label>Match
            <select value={filters.prefix ? 'start' : 'end'} onChange={e => change({ prefix: e.target.value === 'start' })}>
              <option value="end">Same ending</option><option value="start">Same start</option>
            </select>
          </label>
          <label>Length
            <select value={filters.short ? 'short' : 'regular'} onChange={e => change({ short: e.target.value === 'short' })}>
              <option value="regular">Up to 12 letters</option><option value="short">Up to 8 letters</option>
            </select>
          </label>
        </> : <>
          <label>First word (optional)
            <input type="text" placeholder="e.g. Ember" autoComplete="off" value={filters.word}
              aria-invalid={invalid} aria-describedby={invalid ? 'team-error' : undefined}
              onChange={e => change({ word: e.target.value })}/>
          </label>
          <label>Tag length
            <select value={size} onChange={e => setSize(Number(e.target.value))}>
              {[2, 3, 4].map(n => <option key={n} value={n}>{n} letters</option>)}
            </select>
          </label>
        </>}
      </div>
      {invalid && <p id="team-error" role="alert">Use up to 10 letters (A-Z), without spaces or symbols.</p>}
      <fieldset disabled={invalid}>
        <TeamResult mode={mode} size={size} source={source} item={items[0]} lead/>
      </fieldset>
      {syncError && <p role="status">{syncError}</p>}
      <fieldset disabled={invalid} className="team-more">
        <legend>{duo ? 'More matching pairs' : 'More clan names and tags'}</legend>
        <ul>{items.slice(1).map(item => <TeamResult key={String(item)} mode={mode} size={size} source={source} item={item}/>)}</ul>
      </fieldset>
    </form>
    <section className="team-guide">
      <h2>{guide.heading}</h2>
      <p>{guide.tip}</p>
      <div className="tn-questions">
        {guide.faq.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      </div>
      <nav aria-label="Related names">
        <Link to={duo ? '/clan-name-generator' : '/duo-name-generator'}>{duo ? 'Clan Name Generator' : 'Duo Name Generator'}</Link>
        <Link to={'/fortnite/' + mode}>{duo ? 'Fortnite duo names' : 'Fortnite clan names'}</Link>
        <Link to={duo ? '/roblox/rivals' : '/cod/funny'}>{duo ? 'Roblox Rivals names' : 'Funny COD names'}</Link>
        <Link to="/stylish-text-generator">Stylish text</Link>
        <Link to="/favorites">Saved picks</Link>
      </nav>
    </section>
  </div>;
}

export const DuoNameGeneratorPage = () => <TeamNameGenerator mode="duo"/>;
export const ClanNameGeneratorPage = () => <TeamNameGenerator mode="clan"/>;
