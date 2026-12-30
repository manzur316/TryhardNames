// The same handpicked bases feed the static collections and the interactive draws.
import { collectionPicks, extraPicks } from './collectionPicks.js';

export const games = {
  valorant: 'Valorant', fortnite: 'Fortnite', roblox: 'Roblox', minecraft: 'Minecraft',
  cs2: 'Counter-Strike 2', apex: 'Apex Legends', 'gta-rp': 'GTA RP', cod: 'Call of Duty',
  'league-of-legends': 'League of Legends',
  'free-fire': 'Free Fire',
};

export const styles = {
  minimal: 'Minimal', competitive: 'Competitive', japanese: 'Japan-inspired', fantasy: 'Fantasy',
  dark: 'Dark', funny: 'Funny', aesthetic: 'Aesthetic',
};

const words = line => line.split(' ');

// Syllables are composed separately from compounds. Japan-inspired handles are
// phonetic inventions in Latin script, with no claims about meaning or origin.
const palettes = {
  minimal: {
    starts: 'Lu Ne Ri Ve Te Ka Jo Mi Lo Na Fi Sa Eno Ivo Ora Ari Uno Ela Ilo Noa',
    ends: 'lo ra mi ve li ni so va ri no te ka',
    heads: 'Air Still Less Plain Pale Thin Clear Slim Low Fine Soft Half Pure Bare Wide Mono Flat Glass Quiet Open Small Solo Light True',
    tails: 'Line Form Loop Tide Grid Dot Mode Wave Leaf Space Peak Wind Path Beam Phase Point Ray Tone Ring Arc Fold Rune Flow Echo',
  },
  competitive: {
    starts: 'Ax Ro Ja Ki Za Da Vy Ta Ko Ra Ry Zio Aro Kri Eko Tye Axi Velo Dyno Reko',
    ends: 'rix ro ric va tor nex nik den rus vi lex zor',
    heads: 'Swift Rapid Quick Bold Steel Flash First Last High Hyper Cold Sharp Clean Tight Turbo Fast Sonic Split Prime Razor Wild Jet Burst Rush',
    tails: 'Shift Grip Pace Strike Dash Tempo Track Snap Edge Break Chase Drive Trace Surge Drift Spark Pilot Bolt Rush Relay Step Pin Cross Impact',
  },
  japanese: {
    starts: 'Ha Mi Yu To So Aki Rei Ka Hi No Na Sa Ki Yo Ta Ko Ri Su Ma Yuki Kana Natsu Hana Sora',
    ends: 'na ri mi to ka ya ta shi ru ko ki tsu',
    heads: 'Ame Sora Kaze Hoshi Mizu Aki Natsu Koi Yoru Sakura Kumo Umi Haru Tsuki Hikari Kiri Kuro Yuki Nami Asa Hana Tora Mori Gin',
    tails: 'Kite Moon Rain Vale Drift Fox Mist Tide Glow Lotus Star Bloom Bell Plum Light Reed Blade Cloud Peak Leaf Wish Wing Snow Song',
  },
  fantasy: {
    starts: 'Ae Ly Ty Ca Va El Or Is Fa Ky Ri Eri Ily Alu Oly Tali Ara Zae Bri Mae Selu Zephy Ira Ny',
    ends: 'riel wyn lis thal dor ven ros mira laith ren nor dra',
    heads: 'Ember Fable Rune Briar Silver Moss Frost Willow Wyld Opal Amber Dawn Ivy Lark Fern Iron Moon Elder Ash Thorn Mist Flame Astral Storm',
    tails: 'Vale Bard Fang Crest Grove Harp Bloom Drake Crown Glen Wisp Wing Keep Fern Spire Veil Quill Fawn Pyre Hawk Gale Song Knight Wild',
  },
  dark: {
    starts: 'Vo Ny Om Ze On Ky No Du Mor Eri Vor Rav Za Sy Ly Ro Ira Vel Kai Dre Vae Nox Uli Ere',
    ends: 'ren rox ris ven dun mir vin dor rath ron rek lith',
    heads: 'Dusk Grim Pale Black Hollow Raven Veil Dire Feral Lost Night Cold Silent Bleak Ash Deep Ghost Stark Iron Bitter Blind Faded Vile Ruin',
    tails: 'Haze Thorn Shade Raven Maw Shard Crow Wolf Frost Rift Omen Spire Dagger Fang Mist Echo Curse Vow Moon Hollow Veil Dread Mask Flame',
  },
  funny: {
    starts: 'Bo Nu Wu Do Mo Pi Go Lo Po Wa Zu Ru Tu Fu Boo Jig Bim Bon Wob Diz Bop Fizz Zim Wig',
    ends: 'bo puff bun pop do moo goo bug pie bee zo lin',
    heads: 'Sleepy Lost Soggy Spicy Angry Tiny Crispy Salty Silly Lucky Disco Fizzy Sneaky Wobbly Clumsy Dizzy Turbo Shy Hungry Saucy Moody Cozy Baked Jazzy',
    tails: 'Toast Bean Duck Waffle Goose Pickle Nugget Llama Panda Noodle Potato Yeti Muffin Cactus Onion Donut Kiwi Sloth Taco Pigeon Jelly Sock Mango Bread',
  },
  aesthetic: {
    starts: 'Li Ve Lu La Mi El Io Vi Ro Evi Sao Yva Fio Au Na Mei Ari Mae Lo Rya Isla Oli Nia Zia',
    ends: 'la lie ria lya ra lune belle rose via lis len elle',
    heads: 'Velvet Rose Peach Mint Lilac Satin Sugar Honey Mist Pearl Silk Snow Blush Lemon Sea Dew Blue Sweet Peachy Plum Coral Jade Berry Aqua',
    tails: 'Moon Hush Bloom Kiss Drift Rain Song Dream Star Wish Breeze Dune Bay Petal Sky Mist Cloud Wave Glow Dew Light Lake Dusk Heart',
  },
};

// Two directions per game allow both style-led and game-led compounds.
const worlds = {
  'free-fire': ['Gloo Rush Drop Peak Clock Cape Booyah Sky Zone Clash Guild Flare', 'Tap Cover Dash Vault Peak Wall Rush Drop Zone Ace Shift Squad'],
  valorant: ['Spike Lotus Split Haven Ascent Breeze Fade Flank Pearl Flash Neon Bind', 'Peek Flick Dash Aim Drift Entry Smoke Tap Clutch Retake Angle Site'],
  fortnite: ['Storm Sky Edit Crank Chug Tilt Loot Drop Glider Coral Rift Island', 'Build Ramp Pump Drop Zone Glide Crown Cone Edit Box Storm Vault'],
  roblox: ['Brick Pixel Stud Blox Obby Build Tower Block Avatar Park Plaza Spawn', 'Obby Blox Tycoon Tower Build Studio Runner Brick Jump Maker Quest Park'],
  minecraft: ['Nether Redstone Birch Ender Slime Wood Copper Caves Iron Pixel Stone Mob', 'Block Craft Miner Torch Ore Pearl Chest Forge Axe Bed Portal Shard'],
  cs2: ['Dust Mirage Flash Eco Inferno Sand Smoke Nuke Cache Ramp Train Yard', 'Tap Peek Entry Smoke Scope Plant Site Trade Spray Ace Rush Defuse'],
  apex: ['Zip Slide Ring Drop Beacon Phase Wing Rift Jump Storm Rail Squad', 'Strafe Beam Zip Dive Slide Trail Shift Apex Reset Dash Pad Glide'],
  'gta-rp': ['Vice Metro Street Coast Bay Curb Night West Union Palm Route East', 'Drive Drift Crew Lane Vice Auto District Blvd Park Rally Ride Club'],
  cod: ['Recon Bravo Delta Scope Ghost Flash Tango Drop Zone Rogue Tac Echo', 'Recoil Strike Ops Aim Scope Streak Recon Squad Rush Burst Cover Drop'],
  'league-of-legends': ['Rift Hex Rune Baron Mid River Nexus Buff Dragon Ward Top Jungle', 'Lane Drake Rift Baron Wave Ward Blade Gank Charm Buff Flash Roam'],
};

// Compact handles carry the sounds of the selected world even when a full
// compound would exceed the letter budget.
const sounds = {
  'free-fire': 'Fi Re Bo Ya Fe Ru Ro Ka Al Mi Di Te',
  valorant: 'Va Je Lo Ra Ha Xe Ne Fa Pe Sa Te Ko',
  fortnite: 'Fo Ki Zo Ti Ri Skye Lu Pa So To Fi Gu',
  roblox: 'Ro Bo Ki Pi To Bi Mo Lo Do Jo Po Zu',
  minecraft: 'Mi Ne Bi En Co Ru Be Li Fo Cu La Tu',
  cs2: 'Du Mi Ka Nu Tra In Ra Ma Pi Ta Ve De',
  apex: 'Zi Pa Li Ra Ve Ri Wa Fa Ca Lu Vi Ka',
  'gta-rp': 'Vi Lo Ma Te Rio Na Jo Ca Mo Ro Sa Fe',
  cod: 'Co Ta De Re Bra So Do Ka Ro Go Ja Ti',
  'league-of-legends': 'Ri Ba Ne He Lu Mi Yu Ju Ka Fa Vi Ko',
};

const closures = {
  minimal: 'n l s', competitive: 'x k z', japanese: 'n', fantasy: 'r l n',
  dark: 'x r s', funny: 'b p m', aesthetic: 'y l n',
};

// Long endings such as "thorn" cannot complete a four-letter tag.
const shortEndings = {
  competitive: 'ax ex ix ox rk tz rx', fantasy: 'ae er is el yn or ar',
  dark: 'yx ox rn rk ex um th', funny: 'bo po lo do oo up it',
  aesthetic: 'ia ey io ue ve li ra',
};

const themes = {
  minimal: 'one-word clean og brandable 3-letter 4-letter realistic cool',
  competitive: 'sweaty pro tryhard tactical jett chamber radiant aim vct pvp bedwars movement predator rivals',
  japanese: 'anime',
  fantasy: 'medieval survival smp rp',
  dark: 'edgy reyna mafia cartel gang street',
  funny: 'funny',
  aesthetic: 'aesthetic cute soft tiktok avatar luxury',
};
const byKeyword = Object.fromEntries(Object.entries(themes).flatMap(([style, keys]) =>
  words(keys).map(key => [key, style])));

const topics = {
  rivals: 'Duel Scope Slide Parry Rush Shot Peek Strafe Dash Aim Flick Burst',
  jett: 'Gale Breeze Wind Dash Drift Blade Lift Cloud Air Gust Storm Knife',
  reyna: 'Leer Soul Empress Dusk Drain Fang Gaze Shade Eye Hunt Orb Veil',
  chamber: 'Gold Tour Suit Ace Watch Fine Wire Scope Trip Mark Pin Luxe',
  aim: 'Tap Aim Scope Flick Snap Sight Lock Track Grip Cross Shot Peek',
  movement: 'Slide Dash Hop Strafe Zip Glide Jump Snap Roll Shift Rail Drift',
  bedwars: 'Bed Rush Bridge Pearl Wool Block Chest Void Island Forge Team Star',
  survival: 'Torch Wolf Cave Shard Camp Flint Hunt Moss Pick Iron Farm Wood',
  medieval: 'Keep Crown Knight Tower Bard Forge Oath Banner Spire Shield Castle Realm',
  luxury: 'Gold Silk Pearl Vinyl Palm Bay Yacht Crown Satin Limo Gem Luxe',
};

export function collectionBases(slug, extras = false) {
  return [...(extras ? extraPicks : collectionPicks)[slug]];
}

const lengths = { three: [3, 3], four: [4, 4], short: [3, 5], medium: [6, 8], long: [9, 12] };
const pools = new Map();

function valid(name) {
  return /^[a-z]{3,12}$/i.test(name) && !/^(.+)\1$/i.test(name) &&
    !/(.)\1\1|ttv|fuck|shit|cunt|nigg|nazi|porn|rape|dick|piss|slut|^kys$|^cum|^fag|^boob/i.test(name);
}

function buildPool(game, style, keyword, length) {
  const names = new Map();
  const [min, max] = lengths[length] || [3, 12];
  const add = name => {
    if (name.length < min || name.length > max || !valid(name)) return;
    if (length === 'word' && !/^[A-Z]?[a-z]+$/.test(name)) return;
    const key = name.toLowerCase();
    if (!names.has(key)) names.set(key, name);
  };
  function pair(left, right) {
    for (const a of words(left)) for (const b of words(right)) {
      if (a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase())) continue;
      if (/^[a-z]/.test(b) && /^(.{2,})\1/i.test(a + b)) continue;
      add(a + b);
    }
  }
  for (const [path, picks] of Object.entries(collectionPicks)) {
    const [world, theme] = path.split('/');
    if (game && game !== world) continue;
    if (keyword && keyword !== theme) continue;
    if (style && byKeyword[theme] !== style) continue;
    picks.forEach(add);
    extraPicks[path].forEach(add);
  }
  if (keyword === 'realistic' && game === 'gta-rp' && !length) {
    words('Leo Nora Vince Mateo Nico Clara Ada Theo Mara Rio Luca Eva Hugo Iris Kai Sam Dante Rosa Gia Alex Oscar Mia Lou Ezra Miles Zoe Ellis Raya Dean Kira Rex Axel Finn Arlo Wes Liv Remy Nova Kit Omar Maya Vale Diego Ivy Ida Jay Gus Reid Nina Max Mira Joana Bruno Cora Felix').forEach(add);
    pair('Leo Nora Vince Mateo Nico Clara Ada Theo Mara Rio Luca Eva Hugo Iris Kai Sam',
      'Lane Price Vale Cruz Quinn Cole Wynn Reed Torres Ellis Hart Blake Stone Costa');
    return [...names.values()];
  }
  const world = worlds[game];
  for (const id of style ? [style] : Object.keys(palettes)) {
    const { starts, ends, heads, tails } = palettes[id];
    const open = words(sounds[game] || starts).filter(s => /[aeiouy]$/.test(s)).join(' ');
    if (min <= 5) pair(open, length === 'three' ? 'n s l r k t m v z x' : closures[id]);
    if (max >= 4 && min <= 8) {
      pair(open, ends);
      if (length === 'four' && shortEndings[id]) pair(open, shortEndings[id]);
      if (world) pair(words(starts).filter(s => s.length > 2).join(' '), ends);
    }
    if (length === 'word') pair(open, 'lian rion laris renna miren velin sana');
    if (max >= 6 && length !== 'word') {
      if (world) {
        pair(heads, topics[keyword] || world[1]);
        pair(topics[keyword] || world[0], tails);
      } else pair(heads, tails);
    }
  }
  return [...names.values()];
}

// Keep only recent filter combinations. Each collection stays stable for HTML
// and links. A draw shuffles indices without mutating any shared array.
export function namePool({ game = '', style = '', keyword = '', length = '' } = {}) {
  if (!length && keyword === '3-letter') length = 'three';
  if (!length && keyword === '4-letter') length = 'four';
  if (!length && keyword === 'one-word') length = 'word';
  if (style) keyword = '';
  else style = byKeyword[keyword] || '';
  if (!Object.hasOwn(palettes, style)) style = '';
  if (game !== 'general' && !Object.hasOwn(worlds, game)) game = '';
  const key = [game, style, keyword, length].join('/');
  if (!pools.has(key)) {
    if (pools.size >= 16) pools.delete(pools.keys().next().value);
    pools.set(key, Object.freeze(buildPool(game, style, keyword, length)));
  }
  return pools.get(key);
}
