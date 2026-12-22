export function clusterTone(style, format) {
  if (format === 'Styled') return 'violet';
  if (format === 'Compact') return 'cyan';
  if (['sweaty', 'predator', 'pvp', 'bedwars', 'mafia', 'gang', 'cartel', 'aggressive'].includes(style)) return 'red';
  if (['edgy', 'aesthetic', 'cute', 'soft', 'medieval', 'luxury', 'korean', 'dark'].includes(style)) return 'violet';
  return 'cyan';
}
