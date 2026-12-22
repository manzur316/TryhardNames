import { SITE_ORIGIN } from './constants.js';

export function profileSchema(profile) {
  return { '@context': 'https://schema.org', '@type': 'ProfilePage', url: SITE_ORIGIN + '/id/' + profile.slug,
    mainEntity: { '@type': 'Person', name: profile.alias || profile.slug, alternateName: '@' + profile.slug } };
}

export function communityMeta(mode, profile) {
  if (mode === 'profile') {
    const name = profile.alias || profile.slug;
    return {
      title: name + ' | TryhardNames Gaming Passport',
      description: (name + ' (@' + profile.slug + ') · ' + (profile.bio || 'View a public TryhardNames Gaming Passport.')).slice(0, 160),
      path: '/id/' + profile.slug,
      ogType: 'profile',
      ogImage: SITE_ORIGIN + '/passport-preview/' + profile.slug + '.png',
    };
  }
  return mode === 'rank' ? {
    title: 'Verified Platforms Leaderboard | TryhardNames',
    description: 'See who has the most distinct verified platforms on their public Gaming Passport. Equal counts share a rank.',
    path: '/leaderboards',
  } : {
    title: 'Discover Players | TryhardNames',
    description: 'Explore recently listed Gaming Passports. Find players by alias, handle or verified gaming platform.',
    path: '/players',
  };
}
