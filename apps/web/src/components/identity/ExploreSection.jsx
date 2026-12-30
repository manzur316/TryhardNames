import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Gamepad2, Users, Shield } from 'lucide-react';
import { communityEnabled } from '../../config/communityRelease.js';
import './explore.css';

const highlights = [
  ['Saved picks','Revisit your favorite names.','View saved picks','/favorites','passport'],
  ['Identity Kit','Build your gaming identity.','Create Identity','/gaming-passport#gp-alias','identity'],
];
const tools = [
  ['Duo Names','/duo-name-generator','duo'],['Clan Names','/clan-name-generator','clan'],
  ['Roblox Names','/roblox-names','square'],['Gamer Names','/gamer-names','gamepad'],
  ['Stylish Text','/stylish-text-generator','type'],['Nickname Symbols','/nickname-symbols','spark'],
];

function ToolIcon({ name }) {
  if(name === 'duo') return <Users aria-hidden="true"/>;
  if(name === 'clan') return <Shield aria-hidden="true"/>;
  if(name === 'gamepad') return <Gamepad2 aria-hidden="true"/>;
  if(name === 'type') return <span aria-hidden="true">Aa</span>;
  return <svg viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4">
    {name==='spark' ? <path d="M30 3Q33 26 57 30Q34 33 30 57Q27 34 3 30Q26 27 30 3Z"/>
      : <g transform="rotate(16 30 30)"><rect x="10" y="10" width="40" height="40"/><rect x="26" y="26" width="8" height="8" strokeWidth="3"/></g>}
  </svg>;
}

function GameArt({ game }) {
  if (game === 5) return <Flame aria-hidden="true" strokeWidth={1} fill="currentColor" fillOpacity=".25"/>;
  return <svg viewBox="0 0 120 112" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
    {game===1 ? <path d="M99 3 44 65H68L42 108 103 49H76Z" fill="currentColor" fillOpacity=".33"/>
      :game===2 ? [0,25,50].map(y => <path key={y} transform={'translate(0 '+y+')'} d="m40 51 30-30 30 30V36L70 6 40 36Z" fill="currentColor" fillOpacity=".55"/>)
      :game===4 ? <g fill="currentColor" stroke="none">
        <path opacity=".36" d="M-54 112Q30 17 131 61Q41 45-11 112Z"/>
        <path opacity=".68" d="M-18 112Q40 31 129 64Q55 47 9 112Z"/>
        <path d="M19 112Q60 48 133 66Q75 55 38 112Z"/>
      </g> : <g transform={game===3?'translate(31 35) scale(.75)':'translate(2)'}>
        <circle cx="60" cy="57" r="33"/><path d="M60 6V44M60 70V108M9 57H47M73 57H111"/><circle cx="60" cy="57" r="1"/>
      </g>}
  </svg>;
}

export default function ExploreSection({ games, styles }) {
  return <section className="tn-explore" aria-labelledby="tn-explore-heading">
    <h2 id="tn-explore-heading">Explore TryhardNames</h2>
    <div className="ex-features">
      {highlights.map(([name,description,action,path,id]) =>
        <Link key={id} to={path} className={'ex-cut ex-'+id}>
          <div><h3>{name}</h3><p>{description}</p>
            <span className="ex-button">{action}<ArrowRight aria-hidden="true"/></span></div>
          <img alt="" src={'/art/'+id+'.webp'} width="600" height="400" loading="lazy" decoding="async"/>
        </Link>)}
    </div>
    <div className="ex-tools">
      {tools.map(([label,to,id]) => <Link className="ex-cut" key={id} to={to}>
        <div><ToolIcon name={id}/></div><span>{label}</span><ArrowRight aria-hidden="true"/>
      </Link>)}
    </div>
    <h3 className="ex-by-game">Explore by game</h3>
    <div className="ex-games">
      {games.map(({label,to},index) => <Link className="ex-cut" key={to} to={to}>
        <span>{label}<ArrowRight aria-hidden="true"/></span><GameArt game={index}/>
      </Link>)}
    </div>
    <div className="ex-foot"><h3>Browse by style</h3>
      <div>{styles.map(({label,to}) => <Link key={label} to={to}>{label}</Link>)}</div>
      <span>
        {communityEnabled && <Link to="/leaderboards">Leaderboards</Link>}
        <Link to="/gamer-bio-generator">Gamer bio</Link>
      </span>
    </div>
  </section>;
}
