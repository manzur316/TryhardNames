import React from 'react';
import { Link } from 'react-router-dom';
import './siteNavigation.css';
import './siteBrand.css';

// The same "a" repeats in both halves of the wordmark.
const lowerA = 'M10 0H51Q78 0 78 27V80H23Q0 80 0 55Q0 31 23 31H54V26Q54 20 48 20H3ZM54 47H30Q23 47 23 54T30 61H54Z';

export function SiteBrand({ home = '/', label = 'TryHardNames home' }) {
  return (
    <Link className="tn-brand" to={home} aria-label={label}>
      <svg className="tn-wordmark" viewBox="0 0 1385 245" width="232" height="41"
        aria-hidden="true" focusable="false" fill="currentColor" fillRule="evenodd">
        <path d="M0 46 41 0H219L180 46H132L112 147 48 196 81 46ZM113 245 137 112 207 75 195 102H242L251 52 308 0 284 153 222 197 233 140H180L169 197Z" />
        <path className="tn-bolt" d="M156 87 234 0H283L241 42Z" />
        <g className="tn-tryhard">
          <path d="M344 38H446L430 61H402V146H374V61H344Z" />
          <path d="M426 146V89Q426 65 450 65H465L474 86H457Q451 86 451 93V146Z" />
          <path d="M470 65H497L522 117 544 65H571L520 178H493L513 137Z" />
          <path d="M576 38H602V80H641V38H667V146H641V103H602V146H576Z" />
          <path transform="translate(676 66)" d={lowerA} />
          <path d="M763 146V89Q763 66 786 66H820L812 87H794Q787 87 787 94V146Z" />
          <path d="M875 41 900 38V146H846Q820 146 820 120V92Q820 66 846 66H875ZM875 86H853Q845 86 845 94V118Q845 126 853 126H875Z" />
        </g>
        <path d="M910 146V38H936L978 102V38H1004V146H978L936 82V146Z" />
        <path transform="translate(1012 66)" d={lowerA} />
        <path d="M1099 146V66H1191Q1218 66 1218 92V146H1194V93Q1194 86 1187 86H1171V146H1146V86H1123V146Z" />
        <path d="M1297 146H1253Q1226 146 1226 119V93Q1226 66 1253 66H1278Q1305 66 1305 92Q1305 116 1280 116H1250V119Q1250 126 1257 126H1304ZM1250 99H1275Q1282 99 1282 92T1275 85H1257Q1250 85 1250 92Z" />
        <path d="M1385 66 1375 85H1342Q1335 85 1335 91T1342 97H1362Q1385 97 1385 121Q1385 146 1362 146H1308L1318 126H1354Q1361 126 1361 120T1354 114H1334Q1311 114 1311 91Q1311 66 1334 66Z" />
      </svg>
    </Link>
  );
}

export const nameGroups = [
  ['Roblox Names', [
    ['/roblox-names', 'All Roblox Names'],
    ['/roblox/rp', 'Roblox RP Names'],
    ['/roblox/rivals', 'Roblox Rivals Names'],
    ['/roblox-names/cool', 'Cool Roblox Names'],
    ['/roblox-names/funny', 'Funny Roblox Names'],
    ['/roblox-names/aesthetic', 'Aesthetic Roblox Names'],
    ['/roblox-names/tryhard', 'Tryhard Roblox Names'],
  ]],
  ['Gamer Names', [
    ['/gamer-names', 'All Gamer Names'],
    ['/general/3-letter', '3 Letter Names'],
    ['/general/4-letter', '4 Letter Names'],
    ['/gamer-names/cool', 'Cool Gamer Names'],
    ['/gamer-names/funny', 'Funny Gamer Names'],
    ['/gamer-names/pro', 'Pro Gamer Names'],
    ['/gamer-names/edgy', 'Edgy Gamer Names'],
  ]],
  ['Game hubs', [
    ['/minecraft/pvp', 'Minecraft PvP Names'],
    ['/cs2/cool', 'Cool CS2 Names'],
    ['/league-of-legends', 'League of Legends'],
    ['/free-fire-tryhard-names', 'Free Fire Names'],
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
