const symbolFaqs = [
  { question: 'What symbols look good with a short gaming name?', answer: 'Compare ZIP★, ✦ZIP✦ and 【ZIP】. One star keeps the start of the name clear. A matching pair makes the name stand apart in a bio. Plain ZIP is easiest to search.' },
  { question: 'Can I use these symbols in every username?', answer: 'No. A game may accept a star in a profile but reject it in a username. Check the exact field before saving and keep a version with letters only.' },
  { question: 'Why does a symbol look different on another device?', answer: 'Fonts and emoji rendering vary. A filled star might look heavier or appear as an empty box. Compare the result on a second screen, or try a plain dash instead.' },
];

export default {
  toolName: 'Nickname symbols',
  title: 'Nickname Symbols for Gaming - Copy & Paste Stars and Crowns',
  description: 'Copy stars, crowns, hearts and bracket pairs for your gaming name. Preview a nickname like ★ Shadow ★ or 【 Shadow 】 and copy the full name with its symbols.',
  intro: 'Copy a symbol or frame your gaming name.',
  quickGroup: 'Quick copy symbols and pairs',
  quick: { '★': 'star', '♔': 'crown', '♡': 'heart', '✦': 'sparkle', '【】': 'bracket pair', '「」': 'corner brackets' },
  copySymbol: 'Copy symbol',
  success: 'Copied to clipboard!', error: 'Copy failed', history: 'Recent copies', remove: 'Remove from history',
  nickname: 'Your nickname', example: 'Shadow', placeholder: 'e.g. Shadow', fallback: 'tag',
  hint: 'Solo glyphs ignore this field. Wrappers update live.',
  picks: 'Curated picks', picksHint: 'Select a framed name or a single symbol to copy it.',
  categoryLabel: 'Symbol categories', count: n => n + ' shown',
  search: 'Search symbols', searchHint: 'Search symbols, e.g. star or ★',
  empty: 'No matching symbols in this category.', reset: 'Show all symbols',
  frames: 'Framed nicknames',
  faqHeading: 'Symbols for short gaming names', nav: 'Short names and symbols', faqs: symbolFaqs,
  aliases: { crown: ['crown', 'crowns'], bracket: ['bracket', 'brackets'], star: ['star', 'stars'] },
};
