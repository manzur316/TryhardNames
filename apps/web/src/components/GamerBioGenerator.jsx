import React, { useState } from 'react';
import { Layers, Sparkles } from 'lucide-react';
import BioStyleSelector from './BioStyleSelector.jsx';
import BioCard from './BioCard.jsx';
import { generateMultipleBios } from '@/utils/gamerBioGenerator.js';

const presets = {
  Tryhard: { style: 'Tryhard', tone: 'Serious' },
  Aesthetic: { style: 'Casual', tone: 'Aesthetic' },
  Dark: { style: 'Tryhard', tone: 'Dark' },
  Funny: { style: 'Casual', tone: 'Funny' },
  Competitive: { style: 'Tryhard', tone: 'Motivational' },
  Minimal: { style: 'Casual', tone: 'Serious', length: 'Short', useEmojis: false, useSymbols: false },
};

export default function GamerBioGenerator() {
  const [customName, setCustomName] = useState('');
  const [style, setStyle] = useState('Tryhard');
  const [results, setResults] = useState([]);
  const [storageFailed, setStorageFailed] = useState(false);

  function generate(count) {
    const username = customName.trim();
    const bios = generateMultipleBios(count, { ...presets[style], customName: username })
      .map(text => text.replace('my favorite games is life.', 'my favorite games are life.'))
      .map(text => username && !text.includes(username) ? username + ' · ' + text : text);
    const entries = bios.map(text => ({ text, time: Date.now(), style }));
    setResults(entries);
    try {
      const saved = JSON.parse(localStorage.getItem('recentGamerBios') || '[]');
      const updated = [...entries, ...(Array.isArray(saved) ? saved : [])].slice(0, 10);
      localStorage.setItem('recentGamerBios', JSON.stringify(updated));
      setStorageFailed(false);
      window.dispatchEvent(new Event('bioGenerated'));
    } catch {
      setStorageFailed(true);
    }
  }

  return <div className="tn-bio-editor">
    <form onSubmit={e => { e.preventDefault(); generate(1); }}>
      <label>Username (optional)
        <input type="search" value={customName} maxLength={25} placeholder="Your gaming name"
          onChange={e => setCustomName(e.target.value)} />
      </label>
      <BioStyleSelector selectedStyle={style} onSelect={setStyle}/>
      <button type="submit"><Sparkles aria-hidden="true"/>Generate bio</button>
      <button type="button" onClick={() => generate(5)}><Layers aria-hidden="true"/>Generate 5</button>
    </form>
    {storageFailed && <p role="status">Your browser couldn’t save the recent bios on this device.</p>}
    <div aria-live="polite" className="tn-bio-results">
      {results.map(({text,style: selected}) => <BioCard key={text} text={text} label={selected}
        tone={['Aesthetic','Dark'].includes(selected) ? 'violet' : selected === 'Tryhard' ? 'red' : 'cyan'}/>)}
    </div>
  </div>;
}
