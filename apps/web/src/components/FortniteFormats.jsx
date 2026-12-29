import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Shuffle } from 'lucide-react';
import { collectionBases } from '../utils/nameCatalog.js';
import { formatFortnitePick, mixFortnitePicks, separators } from '../utils/fortniteFormats.js';
import { trackEvent } from '../utils/analytics.js';
import CopyButton from './CopyButton.jsx';
import FavoriteStarButton from './FavoriteStarButton.jsx';
import { clusterTone } from './clusterTone.js';

export default function FortniteFormats({ pageData, keyword }) {
  const [bases, setBases] = useState(() => [...pageData.names, ...collectionBases(pageData.slug, true)]);
  const [mark, setMark] = useState('Dot');
  const analytics = { pageSlug: pageData.slug, category: 'fortnite', keyword };
  const labels = { duo: ['Player one', 'Player two'], clan: ['Clan name', 'Team tag'], symbols: [mark === 'Plain' ? 'Plain' : 'Styled'] };
  const [mix, setMix] = useState(0);
  function draw(reset) {
    setBases(reset ? [...pageData.names, ...collectionBases(pageData.slug, true)] : mixFortnitePicks(keyword, bases));
    if (reset) setMark('Dot');
    setMix(reset ? 0 : mix + 1);
    trackEvent('QUICK_MODE_USED', { ...analytics, mode: reset ? 'reset' : 'another' });
  }

  return (
    <section className="mb-14">
      <div className="tn-collection-heading">
        <div>
          <h2>{pageData.namesSectionTitle}</h2>
          <p>{pageData.namesSectionLead}</p>
        </div>
        <div className="tn-format-tools">
          {keyword === 'symbols' && <div role="group" aria-label="Separator">
            {Object.entries(separators).map(([label, glyph]) => (
              <button key={label} type="button" aria-pressed={mark === label}
                onClick={() => setMark(label)}>{glyph} {label}</button>
            ))}
          </div>}
          <button type="button" onClick={() => draw(false)}><Shuffle size={18}/>Another mix</button>
          <button type="button" aria-label="Reset" title="Reset" onClick={() => draw(true)}><RotateCcw size={18}/></button>
        </div>
      </div>
      <span className="sr-only" role="status">{mix ? 'Mix ' + mix : 'Original selection'}: {bases.length} results</span>
      <div id="names" className="tn-format-grid grid">
        {bases.map(base => (
          <article key={base} data-tone={clusterTone(keyword, keyword === 'symbols' ? 'Styled' : '')}
            className="tn-neon-card tn-cluster-pick">
            {formatFortnitePick(base, keyword, separators[mark]).map((name, i) => (
              <div key={name} className="tn-format-row">
                <p>{labels[keyword][i]}</p>
                <span className="th-name-card-title">{name}</span>
                <div className="tn-cluster-actions grid grid-cols-[1fr_auto] gap-2" role="group" aria-label={name}>
                  <CopyButton textToCopy={name} variant="card" className="tn-cluster-copy"
                    analytics={{ ...analytics, source: 'fortnite_' + keyword }}/>
                  <FavoriteStarButton name={name} {...analytics}/>
                </div>
              </div>
            ))}
          </article>
        ))}
      </div>
      <div className="mt-6 text-center"><Link className="underline" to="/favorites">View saved names</Link></div>
    </section>
  );
}
