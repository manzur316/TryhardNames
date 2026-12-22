import React, { useEffect, useState } from 'react';
import BioCard from './BioCard.jsx';

export default function RecentlyGeneratedBios() {
  const [recentBios, setRecentBios] = useState([]);
  useEffect(() => {
    const loadRecent = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('recentGamerBios') || '[]');
        const items = Array.isArray(saved) ? saved : [];
        setRecentBios(items.map(item => typeof item === 'string' ? { text: item } : item)
          .filter(item => typeof item?.text === 'string' && item.text.trim()).slice(0, 6));
      } catch {
        setRecentBios([]);
      }
    };
    loadRecent();
    window.addEventListener('bioGenerated', loadRecent);
    return () => window.removeEventListener('bioGenerated', loadRecent);
  }, []);

  return <section>
    <h2>Recent bios</h2>
    {recentBios.length ? <div className="tn-bio-list">
      {recentBios.map(({ text, time }, index) => <BioCard key={text + index} text={text}
        label={Number.isFinite(time) && !Number.isNaN(new Date(time).getTime()) ? new Date(time).toLocaleString() : 'On this device'}/>)}
    </div> : <p className="tn-library-empty">Your last six bios will appear here on this device.</p>}
  </section>;
}
