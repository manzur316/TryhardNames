import { namePool } from './nameCatalog.js';

// Sparse Fisher–Yates draw. No retry loop, even for a constant RNG or a nearly
// exhausted filter. Give distinct openings and endings priority in each batch.
export function sampleNames(count, options = {}) {
  const { minLength = 3, maxLength = 12, exclude = [], random = Math.random } = options;
  const pool = namePool(options);
  const skip = new Set(exclude.map(value => value.toLowerCase()));
  const swapped = new Map();
  const starts = new Set(), ends = new Set();
  const result = [], similar = [];
  for (let remaining = pool.length; remaining > 0 && result.length < count; remaining--) {
    const index = Math.floor(random() * remaining);
    const name = pool[swapped.get(index) ?? index];
    swapped.set(index, swapped.get(remaining - 1) ?? remaining - 1);
    const key = name.toLowerCase();
    if (skip.has(key) || key.length < minLength || key.length > maxLength) continue;
    const first = key.slice(0, 3), last = key.slice(-3);
    if (starts.has(first) || ends.has(last)) {
      similar.push(name);
      continue;
    }
    starts.add(first);
    ends.add(last);
    result.push(name);
  }
  return result.concat(similar.slice(0, Math.max(0, count - result.length)));
}
