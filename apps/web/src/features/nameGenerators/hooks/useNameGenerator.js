import { useCallback, useRef, useState } from 'react';
import { generateRandomNames, generateRandomName } from '../services/nameGeneratorService.js';

// Supply a reproducible set in the static HTML. The client can draw immediately
// without waiting for a timer or fetching a set of results from the network.
function initialDraw(type, category, count) {
  if (typeof window !== 'undefined') return generateRandomNames(type, category, count);
  let seed = 0;
  for (const letter of type + '/' + category) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return generateRandomNames(type, category, count, [], random);
}

export const useNameGenerator = (type, category, initialCount = 0) => {
  const [generatedNames, setGeneratedNames] = useState(() => initialDraw(type, category, initialCount));
  const previous = useRef(generatedNames);
  const [error, setError] = useState(null);

  const generateNames = useCallback((count = 10) => {
    const next = generateRandomNames(type, category, count, previous.current);
    previous.current = next;
    setGeneratedNames(next);
    setError(next.length ? null : 'No names found for this category.');
    return next;
  }, [type, category]);

  const generateSingleName = useCallback(() => generateRandomName(type, category), [type, category]);
  const clearNames = useCallback(() => {
    previous.current = [];
    setGeneratedNames([]);
    setError(null);
  }, []);

  return { generatedNames, isGenerating: false, error, generateNames, generateSingleName, clearNames };
};
