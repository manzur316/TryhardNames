import React, { useContext, useState } from 'react';
import { Bookmark, Check, Copy, Layers, RefreshCw } from 'lucide-react';
import { FavoritesContext } from '@/contexts/FavoritesContext.jsx';
import { copyTextToClipboard } from '@/utils/clipboard.js';
import { useAsyncLock, useTransientKey } from '@/utils/interactionState.js';
import { trackEvent } from '@/utils/analytics.js';
import HomeExploreAside from '@/components/HomeExploreAside.jsx';
import PassportSpotlight from './PassportSpotlight.jsx';
import { drawPicks, firstPick, formatPick } from './generatorModel.js';
import './generator.css';

function SavePick({ name }) {
  const { isFavorite, addFavorite, removeFavorite, isLoading } = useContext(FavoritesContext);
  const { locked, run } = useAsyncLock();
  const saved = isFavorite(name);
  const label = saved ? 'Remove ' + name + ' from saved picks' : 'Save ' + name;
  function toggle() {
    run(async () => {
      if (saved) await removeFavorite(name);
      else await addFavorite(name, 'General', 'General', 'Neutral', { sourcePath: '/', sourceLabel: 'Name generator' });
      trackEvent(saved ? 'REMOVE_FAVORITE' : 'SAVE_FAVORITE', { pageSlug: '/', source: 'home_generator', name });
    });
  }
  return <button type="button" className="tn-save" onClick={toggle} aria-label={label} title={label}
    disabled={isLoading || locked} aria-pressed={saved}>
    <Bookmark aria-hidden="true" fill={saved ? 'currentColor' : 'none'} strokeWidth={1.8}/>
  </button>;
}

function CopyPick({ name }) {
  const { locked, run } = useAsyncLock();
  const { key, trigger } = useTransientKey();
  function copy() {
    run(async () => {
      const result = await copyTextToClipboard(name);
      trigger(result.ok ? 'Copied' : 'Retry');
      if (result.ok) trackEvent('COPY_NAME', { pageSlug: '/', source: 'home_generator', name });
    });
  }
  const Icon = key === 'Copied' ? Check : Copy;
  return <button type="button" className="tn-action tn-primary tn-copy" onClick={copy} disabled={locked} aria-live="polite">
    <Icon aria-hidden="true"/>{key || 'Copy'}<span className="sr-only"> {name}</span>
  </button>;
}

function Switch({ label, active, onToggle }) {
  return <button type="button" className="tn-option" role="switch" aria-checked={active} onClick={onToggle}>
    {label}<span aria-hidden="true"/>
  </button>;
}

export default function HeroIdentitySection() {
  const [picks, setPicks] = useState([firstPick]);
  const [numbers, setNumbers] = useState(false);
  const [symbols, setSymbols] = useState(true);
  const { syncError } = useContext(FavoritesContext);
  const names = picks.map(pick => formatPick(pick, numbers, symbols));
  const name = names[0];
  const letters = formatPick(picks[0], numbers, false);
  const mark = symbols ? picks[0].symbol : '';
  const size = 100 / Math.max(3, letters.length * .86 + (symbols ? 2.4 : .5));

  return <section className="tn-generator-hero" aria-labelledby="tn-generator-heading">
    <div className="tn-generator-intro">
      <h1 id="tn-generator-heading">Find your next gaming name</h1>
      <p>Generate unique, stylish nicknames for any game.</p>
    </div>
    <div id="generator" className="tn-generator-panel">
      <div className="tn-caption"><h2>Generated name</h2><SavePick name={name}/></div>
      <div className="tn-result">
        <div className="tn-output" aria-live="polite" aria-atomic="true">
          <span className="tn-output-name" style={{ '--tn-fit': size + 'cqi' }} key={name}>
            {mark && <span>{mark}</span>}<bdi>{letters}</bdi>{mark && <span>{mark}</span>}
          </span>
        </div>
        <CopyPick key={name} name={name}/>
      </div>
      <div className="tn-generator-controls">
        <div className="tn-buttons">
          <button type="button" className="tn-action tn-primary" onClick={() => setPicks(drawPicks(false, picks[0].base))}>
            <RefreshCw aria-hidden="true"/>Generate again
          </button>
          <button type="button" className="tn-action tn-secondary" onClick={() => setPicks(drawPicks(true, picks[0].base))}>
            <Layers aria-hidden="true"/>Generate 10
          </button>
        </div>
        <div className="tn-options">
          <Switch label="Numbers" active={numbers} onToggle={() => setNumbers(value => !value)}/>
          <Switch label="Symbols" active={symbols} onToggle={() => setSymbols(value => !value)}/>
        </div>
      </div>
      {syncError && <p role="status" className="tn-save-notice">{syncError}</p>}
      {names.length > 1 && <div className="tn-more">
        <h3 role="status">9 more names</h3>
        <ul>{names.slice(1).map(item => <li key={item}>
          <bdi>{item}</bdi><SavePick name={item}/><CopyPick name={item}/>
        </li>)}</ul>
      </div>}
    </div>
    <PassportSpotlight name={name}/>
    <HomeExploreAside/>
  </section>;
}
