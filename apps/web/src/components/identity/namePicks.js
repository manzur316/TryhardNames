// IDs are stable across layout and ranking changes.
const picks = [
  ['VoidX','Aggressive','red'],['Reaper✨','Mythical','violet'],['ProAim','Competitive','cyan'],
  ['Lethal★','Aggressive','red'],['Phantom⚔️','Mythical','violet'],['ClutchGod','Competitive','cyan'],
  ['Savage⚡','Aggressive','red'],['ApexFrag','Competitive','cyan'],
].map(([name,category,tone],id) => ({id,name,category,tone}));

export function orderPicks(data) {
  const ranked = Array.isArray(data) ? [...new Set(data.filter(id => Number.isInteger(id) && picks[id]))] : [];
  const rest = picks.filter(p => !ranked.includes(p.id));
  return { items: [...ranked.map(id => picks[id]),...rest], live:ranked.length>0 };
}
