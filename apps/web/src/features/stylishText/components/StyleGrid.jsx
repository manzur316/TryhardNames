import React from 'react';
import { ToolResult } from '../../ToolResult.jsx';
import { AlertCircle } from 'lucide-react';
import { stylishCopy } from '../data/stylishLocales.js';

export const StyleGrid = ({ styles, copiedId, onCopy, isDarkMode, lang = 'en' }) => {
  const copy = stylishCopy(lang);
  const { warning } = copy;
  const bgCard = isDarkMode ? 'bg-dark-900' : 'bg-white';
  const borderCard = isDarkMode ? 'border-dark-700' : 'border-gray-200';
  const textMuted = isDarkMode ? 'text-dark-400' : 'text-gray-500';

  if (styles.length === 0) {
    return (
      <div className={`text-center py-16 ${bgCard} rounded-xl border ${borderCard}`}>
        <p className={textMuted}>{copy.empty}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" role="region"
      aria-label={copy.results}>
      {styles.map(style => style.success ? (
        <ToolResult key={style.id} lang={lang} text={style.text} category={style.category}
          label={[style.name, lang === 'en' ? style.category : copy.categories[style.category], style.hasWarning && warning].filter(Boolean).join(' · ')}
          copyLabel={copy.copyStyle(style.name) + (style.hasWarning && lang !== 'en' ? ' · ' + warning : '')}
          copied={copiedId===style.id} onCopy={()=>onCopy(style.text,style.id)}/>
      ) : (
        <div key={style.id} className="rounded-xl border p-4">
          <strong>{style.name}</strong>
          <p><AlertCircle className="inline" size={16}/> {copy.error ?? style.error}</p>
        </div>
      ))}
    </div>
  );
};
