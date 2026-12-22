import { PUBLIC_PROVIDER_NAMES as platformNames } from '../gaming-passport/data/publicPassportV2.js';
export const pageSize = 24;
export const boards = new Map([
  ['rank', ['Verified platforms', 'One point per distinct public verified platform. Select a platform to switch between global and platform positions.']],
  ['xp', ['Passport XP', 'Total XP shared by participating players.']],
  ['weekly', ['Weekly XP', 'XP earned since Monday at 00:00 UTC.']],
  ['monthly', ['Monthly XP', 'All XP earned since the first day of this month at 00:00 UTC.']],
  ['season', ['Season standings', 'This UTC month’s participation XP from check-ins, weekly missions and season missions.']],
  ['rising', ['Rising stars', 'XP earned over the past 30 days by players in their first 30 days since their first Passport XP verification.']],
  ['trending', ['Trending', 'XP earned over the past seven days.']],
  ['following', ['Following', 'Total shared XP among players you follow and your own eligible Passport. Sign in to view this board.']],
  ['popular', ['Most followed', 'Community followers of listed participants.']],
  ['archive', ['Previous season', 'Original final positions and participation XP from the previous closed UTC month.']],
]);
const ranks = new Set(['rookie','bronze','silver','gold','platinum','diamond','master','grandmaster','legend','immortal']);
const knownBadges = new Set(['founder','early_adopter','collector']);
const number = new Intl.NumberFormat('en');

export function distinctions(player) {
  return {
    rank: ranks.has(player.passportRank) ? player.passportRank : null,
    badges: Array.isArray(player.badges) ? [...new Set(player.badges.filter(id => knownBadges.has(id)))] : [],
    frame: player.cosmetic?.frame === 'frame_aurora',
    background: player.cosmetic?.background === 'background_eclipse',
  };
}

export function scoreLabel(mode, player) {
  const connections = mode === 'rank' || mode === 'platform_rank';
  const value = connections ? player.providers.length : player.score;
  const unit = connections ? 'platform' : mode === 'popular' ? 'follower' : 'XP';
  return {
    score: Number.isSafeInteger(value) && value >= 0 ? number.format(value) : '—',
    unit: value === 1 || unit === 'XP' ? unit : unit + 's',
  };
}
const avatarHosts = new Set(['a.ppy.sh', 'avatars.steamstatic.com', 'avatars.fastly.steamstatic.com',
  'avatars.akamai.steamstatic.com', 'rbxcdn.com']);

export function readFilters(directory, params) {
  const requested = params.get('platform');
  const platform = Object.hasOwn(platformNames, requested) ? requested : '';
  const game = params.get('search') === 'games';
  const query = (params.get('q') || '').slice(0, game ? 100 : 64);
  const term = game && query.trim() ? 'game:' + query.trim() : query.trim().replace(/^@/, '');
  const page = Math.min(100000, Math.max(0, parseInt(params.get('page'), 10) - 1 || 0));
  const requestedBoard = params.get('board');
  const board = boards.has(requestedBoard) ? requestedBoard : 'rank';
  const mode = directory
    ? (params.get('tab') === 'featured' ? 'featured' : 'recent')
    : (board === 'rank' && platform && params.get('scope') === 'platform' ? 'platform_rank' : board);
  return { platform, query, page, mode, game, term };
}

export function publicAvatar(value) {
  if (typeof value !== 'string' || value.length > 500) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    if (avatarHosts.has(url.hostname) || url.hostname.endsWith('.rbxcdn.com')) return url.href;
    if (['www.tryhardnames.com','tryhardnames.com'].includes(url.hostname)
      && /^\/passport\/[a-z0-9/-]+\.(png|webp)$/i.test(url.pathname)) return url.pathname;
    return null;
  } catch { return null; }
}

export function compareRanks(a,b) {
  if (a.rank === b.rank) return 'Tied at #' + a.rank;
  const lead = a.rank < b.rank ? a : b;
  const gap = Math.abs(a.rank - b.rank);
  return '@' + lead.slug + ' leads by ' + gap + (gap === 1 ? ' place' : ' places');
}
