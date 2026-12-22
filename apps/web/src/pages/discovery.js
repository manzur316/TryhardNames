import { PUBLIC_PROVIDER_NAMES as platformNames } from '../gaming-passport/data/publicPassportV2.js';
import { resolveAvatarFrame } from '../gaming-passport/data/avatarFrames.js';
import { isCanonicalPublicSlug } from '../gaming-passport/domain/contracts.js';
export const pageSize = 24;
export const boards = new Map([
  ['rank', ['Verified platforms', 'One point per distinct public verified platform. Select a platform to switch between global and platform positions.']],
  ['xp', ['Passport XP', 'Total XP shared by participating players.']],
  ['weekly', ['Weekly XP', 'XP earned since Monday at 00:00 UTC.']],
  ['monthly', ['Monthly XP', 'All XP earned since the first day of this month at 00:00 UTC.']],
  ['season', ['Season standings', 'This UTC month’s participation XP from check-ins, weekly missions and season missions.']],
  ['rising', ['Rising stars', 'XP earned over the past 30 days by players in their first 30 days since their first Passport XP verification.']],
  ['trending', ['Trending', 'XP earned over the past seven days.']],
  ['following', ['Following', 'Shared XP for you and the players you follow. Sign in with a listed Passport and join the community to view this board.']],
  ['popular', ['Most followed', 'Community followers of listed participants.']],
  ['archive', ['Season archive', 'Final positions and participation XP for the selected closed UTC month. Only public participants are shown.']],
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

export const listingKeys = ['q','platform','page','tab','scope','game','search','board','season'];
export const filteredListing = params => listingKeys.some(key => params.has(key));
const validSeason = value => typeof value === 'string' && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value);
const monthLabel = new Intl.DateTimeFormat('en', { month:'long', year:'numeric', timeZone:'UTC' });

export function discoveryMode({ mode, season }) {
  return mode === 'archive' && validSeason(season) ? 'archive:' + season : mode;
}

export function archiveInfo(data) {
  const ids = Array.isArray(data?.seasons) ? [...new Set(data.seasons.filter(validSeason))] : [];
  const options = ids.map(id => ({ id, label: monthLabel.format(new Date(id + '-01T00:00:00Z')) }));
  const selected = validSeason(data?.season) ? data.season : '';
  const available = ids.includes(selected);
  const label = selected ? monthLabel.format(new Date(selected + '-01T00:00:00Z')) : '';
  const empty = available ? 'No public players in this season.'
    : selected ? label + ' is not available in the archive.' : 'No seasons have closed yet.';
  return { options, selected, available, label, empty };
}

export function updateFilters(params, field, value) {
  const next = new URLSearchParams(params);
  next.delete('page');
  if (value) next.set(field, value);
  else next.delete(field);
  if ((field === 'platform' && !value) || field === 'board') next.delete('scope');
  if (field === 'board') next.delete('season');
  return next;
}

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
  const filters = { platform, query, page, mode, game, term };
  const seasons = params.getAll('season');
  if (mode === 'archive' && seasons.length === 1 && validSeason(seasons[0])) filters.season = seasons[0];
  return filters;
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

export function playerPortrait(player) {
  // The directory exposes a theme flag, never the editable scene.
  const moonlit = player.moonlit === true;
  const src = publicAvatar(player.avatarUrl) || (moonlit ? '/art/moonlit-portrait.webp' : null);
  const frame = distinctions(player).frame
    ? { size:74, top:12.7, src:'/passport/rewards/frame_aurora.webp' }
    : resolveAvatarFrame(player.avatarFrameId, moonlit);
  return { src, frame };
}

export function personalRank(me, userId) {
  if (!userId || !isCanonicalPublicSlug(me?.slug) || !Number.isSafeInteger(me.rank) || me.rank < 1) return null;
  return { slug: me.slug, rank: me.rank };
}

export function compareRanks(a,b) {
  if (a.rank === b.rank) return 'Tied at #' + a.rank;
  const lead = a.rank < b.rank ? a : b;
  const gap = Math.abs(a.rank - b.rank);
  return '@' + lead.slug + ' leads by ' + gap + (gap === 1 ? ' place' : ' places');
}
