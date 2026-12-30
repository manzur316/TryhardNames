import React, { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import { communityEnabled } from '../../config/communityRelease.js';
import { allowsMeasurement, recordEvent } from '../../community/metrics.js';
import { observeEntry } from '../../community/passportEntry.js';
import { english } from './generatorLabels.js';
import './passportSpotlight.css';

const platforms = ['steam', 'roblox', 'osu', 'bungie'];

// A local mock-up of the current generator result, never a public player record.
function PassportExample({ name, t }) {
  const size = Math.min(7, 95 / Math.max(1, Array.from(name).length));
  return <div className="tn-pass-stage" aria-hidden="true">
    <div className="tn-pass-card">
      <div className="tn-pass-portrait"/>
      <div className="tn-pass-identity">
        <span>{t.preview}</span>
        <bdi key={name} style={{ '--name-size': size + 'cqi' }}>{name}</bdi>
        <div className="tn-pass-platforms">
          {platforms.map(key => <img key={key} width="44" height="44" alt=""
            decoding="async" src={'/passport/discovery/game-badges-' + key + '.webp'}/>)}
        </div>
      </div>
    </div>
  </div>;
}

export default function PassportSpotlight({ name, t = english }) {
  const actions = useRef(null);
  const measured = useRef(false);
  const seen = useCallback(() => {
    if (measured.current) return;
    measured.current = true;
    recordEvent('home_passport_seen');
  }, []);
  useEffect(() => {
    if (allowsMeasurement()) return observeEntry(actions.current, seen);
  }, [seen]);

  function activate(event) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    seen();
    if (event.currentTarget.pathname === '/players') recordEvent('home_players_open');
  }
  return <section className="tn-pass-spot" aria-labelledby="tn-pass-heading">
    <div className="tn-pass-copy">
      <h2 id="tn-pass-heading">Gaming <span>Passport</span></h2>
      <p>{t.passport}</p>
    </div>
    <PassportExample name={name} t={t}/>
    <div className="tn-pass-actions" ref={actions}>
      <Link to="/gaming-passport" state={{ suggestedAlias: name, passportEntry: 'home' }} onClick={activate} className="tn-pass-open">
        {t.open} <ArrowRight aria-hidden="true"/>
      </Link>
      {communityEnabled && <Link to="/players" className="tn-pass-browse" onClick={activate}>
        <Users aria-hidden="true"/>{t.discover}
      </Link>}
    </div>
  </section>;
}
