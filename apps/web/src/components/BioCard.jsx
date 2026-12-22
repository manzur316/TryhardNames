import React from 'react';
import { Copy, Check } from 'lucide-react';
import { copyTextToClipboard } from '@/utils/clipboard.js';
import { useTransientKey } from '@/utils/interactionState.js';

export default function BioCard({ text, label, tone = 'cyan' }) {
  const { key, trigger } = useTransientKey();
  async function copy() {
    const result = await copyTextToClipboard(text);
    trigger(result.ok ? 'Copied' : 'Retry');
  }
  const Icon = key === 'Copied' ? Check : Copy;
  return <article className="tn-neon-card tn-bio-card" data-tone={tone}>
    <div>
      {label && <small>{label}</small>}
      <p>{text}</p>
    </div>
    <button type="button" onClick={copy} aria-label={key || 'Copy bio'} aria-live="polite" title={key || 'Copy bio'}>
      <Icon size={20} aria-hidden="true"/>
      {key && <span role="status">{key}</span>}
    </button>
  </article>;
}
