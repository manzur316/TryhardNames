// Every game has three-letter calls and longer stems. The pair stays linked
// even when a player swaps the common word from the front to the back.
const themes = {
  any: ['Sky Ray Lux Arc Ash Sol Ion Neo', 'Frost Ember Lunar Nova Echo Solar Storm Night'],
  fortnite: ['Box Mat Aim Sky Win Run Zip Air', 'Storm Drop Zone Rift Crown Ramp Vault Loot'],
  roblox: ['Oby Gem Tap Fun Pop Sky Dev Kit', 'Brick Block Dash Tower Pixel Slide Neon Park'],
  valorant: ['Tap Ace Eco Aim Orb Mid Run Buy', 'Spike Trade Smoke Flash Swing Flick Clutch Site'],
  cod: ['Uav Ops Tac Win Kit Jet Air Gas', 'Gulag Ghost Recon Crate Drop Scope Armor Squad'],
  minecraft: ['Ore Oak Log Bed Axe Pit Sun Gem', 'Stone Block Birch Pearl Flint Ender Red Nether'],
  cs2: ['Awp Eco Kit Mid Aim Pop Tap Ace', 'Smoke Dust Inferno Boost Plant Defuse Ramp Rush'],
};

export const teamGames = Object.keys(themes).filter(key => key !== 'any');

export const teamStyles = {
  ranked: {
    label: 'Competitive',
    pairs: ['Dash Hold', 'Rush Guard', 'Scout Cover', 'Push Pull', 'Entry Trade', 'Snap Lock', 'Peek Swing', 'Climb Dive'],
    clans: 'Relay Patrol Circuit Guard Division Legion Strike Union Command Unit Watch Force',
  },
  clean: {
    label: 'Minimal',
    pairs: ['Day Night', 'Dawn Dusk', 'East West', 'Rise Fall', 'Tide Wave', 'North South', 'High Low', 'Flow Form'],
    clans: 'Club Motion Signal Echo Line Order Arc Mode Orbit Shift Wave Grid',
  },
  cute: {
    label: 'Cute',
    pairs: ['Peach Plum', 'Mint Honey', 'Sugar Spice', 'Cake Cream', 'Lime Lemon', 'Chai Latte', 'Berry Bean', 'Mochi Coco'],
    clans: 'Cafe Picnic Garden Club Party Bunch Bakery House Studio Crew Bloom Circle',
  },
  funny: {
    label: 'Funny',
    pairs: ['Lag Ping', 'Oops Again', 'Drop Miss', 'Lost Found', 'Yeet Ouch', 'Error Retry', 'Snack Nap', 'Panic Chill'],
    clans: 'Tourists Interns Misfits Refunds Errors Snacks Chaos Rookies Extras Detour Panic Outage',
  },
};

export function clanTag(name, size) {
  const [first, last] = name.toUpperCase().split(' ');
  return (first[0] + last[0] + first.slice(1) + last.slice(1)).slice(0, size);
}

export function rosterOptions({ mode, game, style, short, prefix, word }) {
  const theme = themes[game];
  const stems = mode === 'clan' && word ? [word] : theme[mode === 'duo' && short ? 0 : 1].split(' ');
  const { pairs, clans } = teamStyles[style];
  const options = [];
  for (const stem of stems) {
    if (mode === 'clan') {
      for (const end of clans.split(' ')) {
        if (stem.toLowerCase() !== end.toLowerCase()) options.push(stem + ' ' + end);
      }
    } else {
      for (const pair of pairs) {
        const halves = pair.split(' ');
        if (halves.includes(stem)) continue;
        const names = halves.map(part => prefix ? stem + part : part + stem);
        if (names.every(name => name.length <= (short ? 8 : 12))) options.push(names);
      }
    }
  }
  return options;
}

// Bounded draw without replacement. Keep the previous lead out of the next batch.
export function drawRoster(pool, previous, random = Math.random) {
  const remaining = pool.filter(item => String(item) !== String(previous));
  const picks = [];
  while (picks.length < 6 && remaining.length) {
    picks.push(remaining.splice(Math.floor(random() * remaining.length), 1)[0]);
  }
  return picks;
}
