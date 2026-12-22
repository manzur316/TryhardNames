import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import CopyButton from '@/components/CopyButton.jsx';
import { games, collectionBases } from '../utils/nameCatalog.js';
import { sampleNames } from '../utils/nameGenerator.js';
import { trackEvent } from '@/utils/analytics.js';
import { cn } from '@/lib/utils.js';

export default function TrendingNamesModule({
  presetId,
  category,
  keyword,
  pageSlug = '/',
  favorites,
  onToggleFavorite,
  disabled,
  title = 'More names to try',
  compact = false,
  editorial = false,
  drawOptions = { game: category || presetId, keyword },
}) {
  const [items, setItems] = useState(() =>
    editorial ? collectionBases(pageSlug, true) : sampleNames(compact ? 6 : 9, drawOptions)
  );

  const handleRerollCard = (idx, currentDisplay) => {
    const [next] = sampleNames(1, {
      ...drawOptions, exclude: [...(drawOptions.exclude || []), ...items],
    });
    if (!next) return;
    setItems(items.map((name, index) => index === idx ? next : name));
    trackEvent('QUICK_MODE_USED', {
      pageSlug, mode: 'trending_reroll_local', seed: currentDisplay,
      result: next, preset: presetId, category, keyword,
    });
  };

  if (!items.length) return null;

  return (
    <section className={compact ? '' : 'mt-10'}>
      <div className="flex items-end justify-between gap-3 mb-6">
        <div>
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500 dark:text-dark-400">
            Name collection
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-dark-50 tracking-tight">{title}</h2>
        </div>
        {games[presetId] && (
          <span className="th-badge-meta border-cyan-400/30 bg-cyan-500/10 text-cyan-800 dark:text-cyan-200 px-3 py-1.5 rounded-full text-center text-xs font-semibold">
            {games[presetId]}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {items.map((displayName, idx) => {
          const saved = favorites?.has?.(displayName);

          return (
            <div
              key={`trending-${idx}`}
              data-tone={['cyan','violet','red'][idx % 3]}
              className={cn(
                'tn-neon-card group relative flex flex-col rounded-2xl overflow-hidden',
                'border border-white/[0.08] dark:border-white/[0.07]',
                'bg-gradient-to-b from-slate-900/[0.03] to-slate-900/[0.06] dark:from-dark-800/80 dark:to-dark-900',
                'shadow-[0_20px_50px_-28px_rgba(0,0,0,0.65)] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]',
                'ring-1 ring-inset ring-white/[0.04] dark:ring-white/[0.06]',
                'transition-all duration-300 hover:border-white/[0.11] hover:shadow-[0_26px_56px_-22px_rgba(34,211,238,0.07)] dark:hover:border-cyan-400/12'
              )}
            >
              <div className="relative p-4 sm:p-5 flex flex-col flex-1 min-h-[168px]">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 pr-1">
                    <p
                      key={`${idx}-${displayName}`}
                      className="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-dark-50 tracking-tight leading-snug line-clamp-3 break-words [overflow-wrap:anywhere]"
                      title={displayName}
                    >
                      {displayName}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite?.(displayName)}
                    disabled={disabled || !onToggleFavorite}
                    aria-pressed={Boolean(saved)}
                    className={cn(
                      'shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-xl border text-base transition-all duration-200',
                      saved
                        ? 'border-violet-400/40 bg-violet-500/15 text-violet-800 dark:text-violet-200 shadow-[0_0_16px_-6px_rgba(139,92,246,0.45)]'
                        : 'border-slate-200/80 bg-white/80 text-slate-600 hover:border-violet-400/35 hover:text-violet-700 dark:border-dark-600 dark:bg-dark-800/80 dark:text-dark-400 dark:hover:border-violet-500/40 dark:hover:text-violet-200'
                    )}
                    aria-label={(saved ? 'Unfavorite ' : 'Favorite ') + displayName}
                  >
                    ★
                  </button>
                </div>

                <div className="tn-cluster-actions mt-auto pt-5 grid grid-cols-2 gap-2.5">
                  <CopyButton
                    variant="card"
                    textToCopy={displayName}
                    analytics={{ pageSlug, category, keyword, source: 'trending_module' }}
                    className="tn-cluster-copy px-1"
                  />
                  <button
                    type="button"
                    onClick={() => handleRerollCard(idx, displayName)}
                    className={cn(
                      'relative flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2.5',
                      'text-[11px] font-bold uppercase tracking-[0.12em]',
                      'border border-cyan-400/45 bg-gradient-to-b from-cyan-500/20 to-cyan-600/[0.08]',
                      'text-cyan-900 shadow-[0_0_22px_-8px_rgba(34,211,238,0.45)]',
                      'hover:border-cyan-300/70 hover:from-cyan-400/25 hover:shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)]',
                      'active:scale-[0.98] transition-all duration-200',
                      'dark:text-cyan-50 dark:border-cyan-400/50'
                    )}
                    aria-label={'Reroll ' + displayName}
                  >
                    <RefreshCw className="w-3.5 h-3.5 opacity-90" aria-hidden />
                    Reroll
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
