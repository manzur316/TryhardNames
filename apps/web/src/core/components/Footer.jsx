import React from 'react';
import { Link } from 'react-router-dom';
import { SiteBrand, nameGroups } from './SiteBrand.jsx';
import { communityEnabled } from '../../config/communityRelease.js';

export const Footer = () => (
  <footer className="tn-footer">
    <div className="tn-directory">
      <div>
        <SiteBrand />
        <p>Build a gaming identity and share your verified accounts in one Passport.</p>
        <Link to="/gaming-passport">Gaming Passport</Link>
        {communityEnabled && <Link to="/players">Discover Players</Link>}
        {communityEnabled && <Link to="/leaderboards">Leaderboards</Link>}
      </div>
      {nameGroups.map(([label, links]) => (
        <nav key={label} aria-label={label}>
          <h2>{label}</h2>
          {links.filter(([to]) => !['/valorant/aesthetic', '/fortnite/og', '/cod/funny', '/general/cool'].includes(to))
            .map(([to, text]) => <Link key={to} to={to}>{text}</Link>)}
        </nav>
      ))}
      <nav aria-label="Tools">
        <h2>Tools</h2>
        <Link to="/">Generator</Link>
        <Link to="/duo-name-generator">Duo Name Generator</Link>
        <Link to="/clan-name-generator">Clan Name Generator</Link>
        <Link to="/nickname-symbols">Symbols</Link>
        <Link to="/stylish-text-generator">Stylish Text</Link>
        <Link to="/gamer-bio-generator">Gamer Bio Generator</Link>
        <Link to="/favorites">Saved picks</Link>
      </nav>
    </div>
    <div className="tn-legal">
      <span>&copy; {new Date().getFullYear()} TryHardNames</span>
      <Link to="/about">About</Link>
      <Link to="/contact">Contact</Link>
      <Link to="/privacy-policy">Privacy</Link>
      <Link to="/terms-of-service">Terms</Link>
    </div>
  </footer>
);
