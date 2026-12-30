import React, { useContext, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Copy, Layers, RefreshCw, SlidersHorizontal, LockKeyhole } from 'lucide-react';
import { FavoritesContext } from '@/contexts/FavoritesContext.jsx';
import { copyTextToClipboard } from '@/utils/clipboard.js';
import { useAsyncLock, useTransientKey } from '@/utils/interactionState.js';
import { recordEvent } from '@/community/metrics.js';
import { games, styles } from '@/utils/nameCatalog.js';
import PassportSpotlight from './PassportSpotlight.jsx';
import { drawPicks, firstPick, formatPick, outputFit } from './generatorModel.js';
import './generator.css';

function SavePick({ name, source }) {
  const { isFavorite, addFavorite, removeFavorite, isLoading } = useContext(FavoritesContext);
  const { locked, run } = useAsyncLock();
  const saved = isFavorite(name);
  const label = saved ? 'Remove ' + name + ' from saved picks' : 'Save ' + name;
  function toggle() {
    run(async () => {
      if (saved) return removeFavorite(name);
      const meta = source || { sourcePath: '/', sourceLabel: 'Name generator' };
      const added = await addFavorite(name, 'General', 'General', 'Neutral', meta);
      if (added && !source) recordEvent('home_save');
    });
  }
  return <button type="button" className="tn-save" onClick={toggle} aria-label={label} title={label}
    disabled={isLoading || locked} aria-pressed={saved}>
    <Bookmark aria-hidden="true" fill={saved ? 'currentColor' : 'none'} strokeWidth={1.8}/>
  </button>;
}

function CopyPick({ name, source }) {
  const { locked, run } = useAsyncLock();
  const { key, trigger } = useTransientKey();
  function copy() {
    run(async () => {
      const result = await copyTextToClipboard(name);
      trigger(result.ok ? 'Copied' : 'Retry');
      if (result.ok && !source) recordEvent('home_copy');
    });
  }
  const Icon = key === 'Copied' ? Check : Copy;
  return <button type="button" className="tn-action tn-primary tn-copy" onClick={copy} disabled={locked} aria-live="polite">
    <Icon aria-hidden="true"/>{key || 'Copy'}<span className="sr-only"> {name}</span>
  </button>;
}

function Switch({ label, active, onToggle, locked }) {
  return <button type="button" className="tn-option" role="switch" aria-checked={active} onClick={onToggle}
    disabled={locked} aria-describedby={locked ? 'tn-compatible' : undefined}>
    {locked && <LockKeyhole size={15} aria-hidden="true"/>}{label}<span aria-hidden="true"/>
  </button>;
}

function Filter({ label, choices, value, onChange, disabled }) {
  return <label>{label}
    <select value={value} disabled={disabled} onChange={event => onChange(event.target.value)}>
      {Object.entries(choices).map(([id, text]) => <option key={id} value={id}>{text}</option>)}
    </select>
  </label>;
}

export default function HeroIdentitySection({
  game = '', title = 'Find your next gaming name',
  intro = 'Generate unique, stylish nicknames for any game.', example = firstPick, source,
}) {
  const defaults = { game, style: '', length: '' };
  const [picks, setPicks] = useState(() => typeof window === 'undefined' ? [example] : drawPicks(false, null, defaults));
  const [numbers, setNumbers] = useState(false);
  const [useSymbols, setUseSymbols] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [filters, setFilters] = useState(defaults);
  const recent = useRef([]);
  const active = Object.keys(filters).filter(key => filters[key] !== defaults[key]).length;
  const symbols = !filters.game && useSymbols;

  function generate(batch, next = filters) {
    recent.current = [...picks.map(pick => pick.base), ...recent.current].slice(0, 40);
    setPicks(drawPicks(batch, picks[0].base, next, recent.current));
    if (!source) recordEvent('home_generate');
  }
  function changeFilters(next) {
    setFilters(next);
    generate(picks.length > 1, next);
  }

  const { syncError } = useContext(FavoritesContext);
  const names = picks.map(pick => formatPick(pick, numbers, symbols));
  const name = names[0];
  const letters = formatPick(picks[0], numbers, false);
  const mark = symbols ? picks[0].symbol : '';

  return <section className="tn-generator-hero" aria-labelledby="tn-generator-heading">
    <div className="tn-generator-intro">
      <h1 id="tn-generator-heading">{title}</h1>
      <p>{intro}</p>
    </div>
    <div id="generator" className="tn-generator-panel">
      <div className="tn-caption">
        <h2>Generated name</h2>
        <button type="button" className="tn-filter-toggle" aria-expanded={expanded} aria-controls="tn-filters"
          onClick={() => setExpanded(value => !value)}>
          <SlidersHorizontal size={17} aria-hidden="true"/>Filters{active > 0 && <span>{active}</span>}
        </button>
        <SavePick name={name} source={source}/>
      </div>
      <div id="tn-filters" hidden={!expanded}>
        <div className="tn-filter-row">
          <Filter label="Game" choices={{ '': 'Any game', ...games }} value={filters.game} disabled={Boolean(game)}
            onChange={game => changeFilters({ ...filters, game })}/>
          <Filter label="Style" choices={{ '': 'All styles', ...styles }} value={filters.style}
            onChange={style => changeFilters({ ...filters, style })}/>
          <Filter label="Base length" choices={{ '': 'Any length', three: '3 letters', four: '4 letters', short: '3–5 letters', medium: '6–8 letters', long: '9–12 letters' }}
            value={filters.length} onChange={length => changeFilters({ ...filters, length })}/>
          <button type="button" disabled={!active} onClick={() => changeFilters(defaults)}>Reset filters</button>
        </div>
      </div>
      <div className="tn-result">
        <div className="tn-output" aria-live="polite" aria-atomic="true">
          <span className="tn-output-name" style={{ '--tn-fit': outputFit(letters, symbols) }} key={name}>
            {mark && <span>{mark}</span>}<bdi>{letters}</bdi>{mark && <span>{mark}</span>}
          </span>
        </div>
        <CopyPick key={name} name={name} source={source}/>
      </div>
      <div className="tn-generator-controls">
        <div className="tn-buttons">
          <button type="button" className="tn-action tn-primary" onClick={() => generate(false)}>
            <RefreshCw aria-hidden="true"/>Generate again
          </button>
          <button type="button" className="tn-action tn-secondary" onClick={() => generate(true)}>
            <Layers aria-hidden="true"/>Generate 10
          </button>
        </div>
        <div className="tn-options">
          <Switch label="Numbers" active={numbers} onToggle={() => setNumbers(value => !value)}/>
          <Switch label="Symbols" active={symbols} locked={Boolean(filters.game)} onToggle={() => setUseSymbols(value => !value)}/>
        </div>
      </div>
      {filters.game && <p id="tn-compatible" className="tn-compatible">
        {games[filters.game]} · Letters and optional numbers only.{!game && ' Choose Any game to use symbols.'}
      </p>}
      {syncError && <p role="status" className="tn-save-notice">{syncError}</p>}
      {names.length > 1 && <div className="tn-more">
        <h3 role="status">9 more names</h3>
        <ul>{names.slice(1).map(item => <li key={item}>
          <bdi>{item}</bdi><SavePick name={item} source={source}/><CopyPick name={item} source={source}/>
        </li>)}</ul>
      </div>}
    </div>
    {!source && <nav aria-label="Name collections" className="tn-name-links">
      <Link to="/roblox/rivals">Roblox Rivals</Link>
      <Link to="/cs2/cool">CS2 names</Link>
      <Link to="/general/3-letter">3 letters</Link>
      <Link to="/general/4-letter">4 letters</Link>
      <Link to="/nickname-symbols" state={{ styleName: letters }}>Add symbols</Link>
    </nav>}
    <PassportSpotlight name={name}/>
  </section>;
}
