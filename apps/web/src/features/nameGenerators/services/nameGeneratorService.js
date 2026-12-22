import { namePool } from '../../../utils/nameCatalog.js';
import { sampleNames } from '../../../utils/nameGenerator.js';
import { hubPicks } from '../../../utils/hubPicks.js';

const editorial = Object.values(hubPicks).flat();

export function getHubPicks(type, category) {
  const slug = type + '-names' + (category === 'all' ? '' : '/' + category);
  return hubPicks[slug] || [];
}

const categoryMetadata = {
  roblox: {
    cool: { title: 'Cool', desc: 'Edgy and awesome names that stand out.', emoji: '⚡' },
    funny: { title: 'Funny', desc: 'Hilarious names to make players laugh.', emoji: '😂' },
    aesthetic: { title: 'Aesthetic', desc: 'Pleasing, soft, and stylish names.', emoji: '✨' },
    tryhard: { title: 'Tryhard', desc: 'Sweaty and competitive names.', emoji: '🎯' }
  },
  gamer: {
    cool: { title: 'Cool', desc: 'Sleek and memorable gamertags.', emoji: '⚡' },
    funny: { title: 'Funny', desc: 'Gamertags that will get a laugh in the lobby.', emoji: '😂' },
    pro: { title: 'Pro', desc: 'Clean, professional names for competitive play.', emoji: '🏆' },
    edgy: { title: 'Edgy', desc: 'Dark and intimidating names.', emoji: '💀' }
  }
};

function optionsFor(type, category) {
  if (!Object.hasOwn(categoryMetadata, type)) return null;
  const game = type === 'roblox' ? 'roblox' : 'general';
  if (category === 'all') return { game };
  if (!Object.hasOwn(categoryMetadata[type], category)) return null;
  return { game, keyword: category };
}

export const getNamesByCategory = (type, category) => {
  const options = optionsFor(type, category);
  return options ? namePool(options) : [];
};

export const getCategoriesForType = (type) => {
  if (!categoryMetadata[type]) return [];
  return Object.keys(categoryMetadata[type]).map(key => ({
    id: key,
    ...categoryMetadata[type][key]
  }));
};

export const getCategoryInfo = (type, category) => {
  if (!categoryMetadata[type] || !categoryMetadata[type][category]) return null;
  return categoryMetadata[type][category];
};

export const generateRandomNames = (type, category, count = 10, exclude = [], random = Math.random) => {
  const options = optionsFor(type, category);
  return options ? sampleNames(count, { ...options, exclude: [...editorial, ...exclude], random }) : [];
};

export const generateRandomName = (type, category) => generateRandomNames(type, category, 1)[0] || '';
