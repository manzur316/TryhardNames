import { collectionBases } from './nameCatalog.js';

const partners = {
  Scout: 'Guard', Rise: 'Fall', Anchor: 'Sail', Left: 'Right', Spark: 'Flame',
  North: 'South', First: 'Last', Day: 'Night', Push: 'Pull', Peak: 'Valley',
  Red: 'Blue', Bolt: 'Flash', Dash: 'Drift', Gold: 'Silver', Chill: 'Heat',
  Sun: 'Moon', Lead: 'Follow', East: 'West', Dawn: 'Dusk', Fast: 'Slow',
  Fire: 'Ice', Up: 'Down',
};

export const separators = { Dot: '.', Dash: '-', Star: '✦', Plain: '' };

export function formatFortnitePick(base, keyword, separator) {
  const [head, tail] = base.match(/[A-Z][a-z]+/g);
  if (keyword === 'duo') return [base, head + partners[tail]];
  if (keyword === 'clan') return [base, head[0] + tail[0]];
  return [head + separator + tail];
}

// Recombine the two halves of editorial picks, keeping both members of a pair together.
export function mixFortnitePicks(keyword, previous, random = Math.random) {
  const slug = 'fortnite/' + keyword;
  const pool = [...collectionBases(slug), ...collectionBases(slug, true)];
  const options = pool.map(base => base.match(/[A-Z][a-z]+/g));
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  const next = [];
  const used = new Set(previous);
  for (const [head] of options) {
    const tails = options.map(([, tail]) => tail).filter(tail =>
      head !== tail && !used.has(head + tail) && (head + tail).length <= 12);
    if (!tails.length) continue;
    const name = head + tails[Math.floor(random() * tails.length)];
    used.add(name);
    next.push(name);
    if (next.length === previous.length) break;
  }
  return next;
}
