import React from 'react';
import { Link } from 'react-router-dom';
import './siteNavigation.css';

export function SiteBrand() {
  return (
    <Link className="tn-brand" to="/" aria-label="TryHardNames home">
      <svg viewBox="0 0 32 24" width="32" height="24" aria-hidden="true">
        <path fill="currentColor" d="M0 23 20 1h11L8 23Z"/>
        <path fill="#00b5df" d="m11 24 11-13h10L20 24Z"/>
      </svg>
      <span>TryHard<b>Names</b></span>
    </Link>
  );
}

export const nameGroups = [
  ['Roblox Names', [
    ['/roblox-names', 'All Roblox Names'],
    ['/roblox-names/cool', 'Cool Roblox Names'],
    ['/roblox-names/funny', 'Funny Roblox Names'],
    ['/roblox-names/aesthetic', 'Aesthetic Roblox Names'],
    ['/roblox-names/tryhard', 'Tryhard Roblox Names'],
  ]],
  ['Gamer Names', [
    ['/gamer-names', 'All Gamer Names'],
    ['/gamer-names/cool', 'Cool Gamer Names'],
    ['/gamer-names/funny', 'Funny Gamer Names'],
    ['/gamer-names/pro', 'Pro Gamer Names'],
    ['/gamer-names/edgy', 'Edgy Gamer Names'],
  ]],
  ['Game hubs', [
    ['/league-of-legends', 'League of Legends'],
    ['/valorant/sweaty', 'Sweaty Valorant Names'],
    ['/valorant/aesthetic', 'Aesthetic Valorant Names'],
    ['/fortnite/tryhard', 'Tryhard Fortnite Names'],
    ['/fortnite/og', 'OG Fortnite Names'],
    ['/cod/sweaty', 'Sweaty COD Names'],
    ['/cod/funny', 'Funny COD Names'],
    ['/general/best', 'Best Gaming Names'],
    ['/general/cool', 'Cool Gaming Names'],
  ]],
];
