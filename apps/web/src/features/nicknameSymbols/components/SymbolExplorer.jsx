import React, { useState } from 'react';
import { ToolResult } from '../../ToolResult.jsx';
import { Check, Search } from 'lucide-react';
import { SYMBOL_CATEGORIES } from '../utils/symbolCatalog.js';
import { copyAction, searchSymbols, symbolLocale } from '../data/symbolLocales.js';

/**
 * Symbol categories, glyph grid, and framed nickname combos. Preview tag lives in PreviewTagStrip (page top).
 */
export const SymbolExplorer = ({
  lang = 'en',
  glyphs = [],
  combos = [],
  activeCategory,
  onCategoryChange,
  copiedId,
  onCopy,
  isDarkMode
}) => {
  const copy = symbolLocale(lang);
  const isEnglish = lang === 'en';
  const showGlyphSection = activeCategory !== 'Combos';
  const [query, setQuery] = useState('');
  const visibleGlyphs = searchSymbols(glyphs, query, lang);
  const heading = copy.categories?.[activeCategory]?.heading ??
    (activeCategory === 'All' ? 'Gaming symbols' : activeCategory + ' symbols');
  const count = visibleGlyphs.length;
  const muted = isDarkMode ? 'text-dark-400' : 'text-slate-500';
  const card = isDarkMode ? 'bg-dark-900 border-dark-700' : 'bg-white border-slate-200';
  const chipOff = isDarkMode
    ? 'border-dark-600 text-dark-300 hover:bg-dark-800'
    : 'border-slate-200 text-slate-600 hover:bg-slate-50';

  return (
    <div id="tool-library" className="space-y-8">
      {/* Category navigation — exploration first */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={copy.categoryLabel}>
        {SYMBOL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat}
            onClick={() => onCategoryChange(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors min-h-[44px] active:scale-[0.98] ${
              activeCategory === cat
                ? 'bg-accent-purple text-white ring-1 ring-accent-purple/40'
                : `bg-transparent border ${chipOff}`
            }`}
          >
            {copy.categories?.[cat].label ?? cat}
          </button>
        ))}
      </div>

      {/* Dense glyph grid — instant payoff */}
      {showGlyphSection && (
        <section aria-labelledby="glyph-heading">
          <div className="flex items-end justify-between gap-4 mb-3">
            <div>
              <h2 id="glyph-heading" className="text-lg font-bold text-slate-900 dark:text-dark-50">
                {heading}
              </h2>
            </div>
            <span role="status" className={`text-xs tabular-nums shrink-0 ${muted}`}>
              {copy.count(count)}
            </span>
          </div>
          <label className="relative mb-4 block max-w-md">
            <Search size={18} className="absolute left-3 top-3.5 pointer-events-none" aria-hidden />
            <input type="search" aria-label={copy.search} value={query}
              placeholder={copy.searchHint}
              onChange={event => setQuery(event.target.value)}
              className={`w-full min-h-11 rounded-lg border pl-10 pr-3 text-base ${card}`} />
          </label>
          {!visibleGlyphs.length && <div className="flex flex-wrap items-center gap-x-4">
            <p>{copy.empty}</p>
            <button className="underline font-semibold" type="button"
              onClick={() => { setQuery(''); onCategoryChange('All'); }}>
              {copy.reset}
            </button>
          </div>}

          <div className="grid grid-cols-4 xs:grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
            {visibleGlyphs.map((g) => {
              const isCopied = copiedId === g.id;
              const label = copy.glyphNames?.[g.char] ?? g.label;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onCopy(g.char, g.id)}
                  title={isEnglish ? `Copy ${g.char}` : `${copyAction(copy, g.char)}: ${label}`}
                  aria-label={`${copy.copySymbol} ${g.char}, ${label}`}
                  className={`group relative flex flex-col items-center justify-center gap-1 min-h-[56px] rounded-xl border transition-colors active:scale-[0.97] ${card} ${
                    isCopied ? 'border-green-500/60 bg-green-500/10' : 'hover:border-accent-purple/50'
                  }`}
                >
                  <span className="text-2xl sm:text-[26px] leading-none select-none">{g.char}</span>
                  <span className={`text-[9px] uppercase tracking-wide ${isEnglish ? 'truncate' : 'break-words'} max-w-[92%] ${muted}`}>
                    {label}
                  </span>
                  {isCopied && (
                    <span className="absolute top-1 right-1 text-green-500">
                      <Check className="w-3.5 h-3.5" aria-hidden />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Framed layouts — shared nicknameSymbols patterns */}
      <section
        className={`rounded-2xl border p-4 sm:p-5 ${card}`}
        aria-labelledby="combo-heading"
      >
        <h2 id="combo-heading" className="text-lg font-bold text-slate-900 dark:text-dark-50 mb-1">
          {copy.frames}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {combos.map(row => (
            <ToolResult key={row.id} lang={lang} text={row.preview} label={row.name} category={row.category}
              copyLabel={`${copyAction(copy, row.name)}: ${row.preview}`} copied={copiedId===row.id}
              onCopy={()=>onCopy(row.copyText,row.id)}/>
          ))}
        </div>
      </section>
    </div>
  );
};
