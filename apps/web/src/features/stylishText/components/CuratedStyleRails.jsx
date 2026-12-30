import React, { useMemo } from 'react';
import { ToolResult } from '../../ToolResult.jsx';
import { textStyles } from '@/utils/textStyleConverter.js';
import { STYLISH_DISCOVERY_RAILS } from '../data/stylishDiscovery.js';
import { stylishCopy } from '../data/stylishLocales.js';

/**
 * Compact horizontal rails — editorial “best picks” before the full catalog.
 */
export const CuratedStyleRails = ({
  inputText,
  generateStylishText,
  onCopy,
  copiedId,
  isDarkMode,
  lang = 'en'
}) => {
  const copy = stylishCopy(lang);
  const sample = inputText || 'Tryhard';
  const muted = isDarkMode ? 'text-dark-500' : 'text-slate-500';

  const rails = useMemo(() => {
    return STYLISH_DISCOVERY_RAILS.map((rail) => {
      const items = rail.styleIds
        .map((styleId) => {
          const def = textStyles[styleId];
          if (!def) return null;
          const out = generateStylishText(sample, def.transform);
          if (!out.success) return null;
          return {
            styleId,
            category: def.category,
            name: copy.names[styleId] ?? def.name,
            text: out.text,
            copyKey: `curated-${rail.id}-${styleId}`
          };
        })
        .filter(Boolean);
      return { ...rail, ...copy.rails[rail.id], items };
    }).filter((r) => r.items.length > 0);
  }, [sample, generateStylishText, copy]);

  if (rails.length === 0) return null;

  return (
    <section className="space-y-8" aria-labelledby="stylish-curated-heading">
      <div className="border-t border-slate-200 dark:border-dark-800 pt-6">
        <h2
          id="stylish-curated-heading"
          className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-dark-500 mb-1"
        >
          {copy.curated}
        </h2>
      </div>

      {rails.map((rail) => (
        <div key={rail.id} className="space-y-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-dark-50">{rail.title}</h3>
            <p className={`text-xs mt-0.5 ${muted}`}>{rail.subtitle}</p>
          </div>

          <div
            className="flex gap-2 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-thin -mx-1 px-1"
            role="group"
            aria-label={rail.title}
          >
            {rail.items.map(item => (
              <ToolResult key={item.copyKey} lang={lang} text={item.text} label={item.name} category={item.category}
                copyLabel={copy.copyPick?.(item.name)}
                copied={copiedId===item.copyKey} onCopy={()=>onCopy(item.text,item.copyKey)}/>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
};
