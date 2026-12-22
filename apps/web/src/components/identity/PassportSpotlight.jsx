import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import { communityEnabled } from '../../config/communityRelease.js';
import './passportSpotlight.css';

const platforms = ['steam', 'roblox', 'osu', 'bungie'];

// A local mock-up of the current generator result, never a public player record.
function PassportExample({ name }) {
  const size = Math.min(7, 95 / Math.max(1, Array.from(name).length));
  return <div className="tn-pass-stage" aria-hidden="true">
    <div className="tn-pass-card">
      <div className="tn-pass-portrait"/>
      <div className="tn-pass-identity">
        <span>Passport preview</span>
        <bdi key={name} style={{ '--name-size': size + 'cqi' }}>{name}</bdi>
        <div className="tn-pass-platforms">
          {platforms.map(key => <img key={key} width="44" height="44" alt=""
            decoding="async" src={'/passport/discovery/game-badges-' + key + '.webp'}/>)}
        </div>
      </div>
    </div>
  </div>;
}

export default function PassportSpotlight({ name }) {
  return <section className="tn-pass-spot" aria-labelledby="tn-pass-heading">
    <div className="tn-pass-copy">
      <h2 id="tn-pass-heading">Gaming <span>Passport</span></h2>
      <p>Link your games, earn badges and share one player profile.</p>
    </div>
    <PassportExample name={name}/>
    <div className="tn-pass-actions">
      <Link to="/gaming-passport" state={{ suggestedAlias: name }} className="tn-pass-open">
        Open Passport <ArrowRight aria-hidden="true"/>
      </Link>
      {communityEnabled && <Link to="/players" className="tn-pass-browse">
        <Users aria-hidden="true"/>Discover players
      </Link>}
    </div>
  </section>;
}
