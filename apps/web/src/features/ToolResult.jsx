import React from 'react';
import { Copy, Check } from 'lucide-react';
import { toolLabels } from './toolLabels.js';

export function ToolResult({text,label,category,copyLabel,copied,onCopy,lang='en'}) {
  const action = toolLabels[lang].copy + ' ' + label;
  const done = toolLabels[lang].copied;
  const tone = /clan|competitive|esports|weapon|sword|skull|lightning/i.test(category)
    ? 'red' : /decorative|aesthetic|bio|heart|flower|lotus|sakura|moon|sparkle|music|soft/i.test(category) ? 'violet' : 'cyan';
  return <button type="button" className="tn-result-card tn-neon-card" data-tone={tone} onClick={onCopy}
    aria-label={copyLabel || action} title={copied ? done : action}>
    <span className="tn-result-value" dir="auto">{text}</span>
    <span className="tn-result-label">{label}</span>
    <span className="tn-result-icon" aria-hidden="true">
      {copied?<Check size={19}/>:<Copy size={19}/>}
    </span>
  </button>;
}
