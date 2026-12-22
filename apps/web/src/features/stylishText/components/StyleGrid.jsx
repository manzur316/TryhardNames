import React from 'react';
import { ToolResult } from '../../ToolResult.jsx';
import { AlertCircle } from 'lucide-react';

export const StyleGrid = ({ styles, copiedId, onCopy, isDarkMode }) => {
  const bgCard = isDarkMode ? 'bg-dark-900' : 'bg-white';
  const borderCard = isDarkMode ? 'border-dark-700' : 'border-gray-200';
  const textMuted = isDarkMode ? 'text-dark-400' : 'text-gray-500';

  if (styles.length === 0) {
    return (
      <div className={`text-center py-16 ${bgCard} rounded-xl border ${borderCard}`}>
        <p className={textMuted}>No styles found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" role="region" aria-label="Generated text styles">
      {styles.map(style => style.success ? (
        <ToolResult key={style.id} text={style.text} category={style.category}
          label={style.name+' · '+style.category+(style.hasWarning?' · Partial support':'')}
          copyLabel={`Copy ${style.name} style to clipboard`}
          copied={copiedId===style.id} onCopy={()=>onCopy(style.text,style.id)}/>
      ) : (
        <div key={style.id} className="rounded-xl border p-4">
          <strong>{style.name}</strong>
          <p><AlertCircle className="inline" size={16}/> {style.error}</p>
        </div>
      ))}
    </div>
  );
};