import React from 'react';
import BioCard from './BioCard.jsx';

const examples = [
  { text: "I carry my team heavier than my groceries. 🔥" },
  { text: "✦ Casual Gamer | Just here for the vibes ✦" },
  { text: "Grinding to the top. Fear the unseen. ⚔️" },
  { text: "My aim is potato, but my heart is gold. 🥔" },
  { text: "Leveling up in real life and in-game. 🎮" }
];

export default function MostCopiedBiosSection() {
  return <section>
    <h2>Short bios to copy</h2>
    <div className="tn-bio-list">
      {examples.map(({ text, style }) => <BioCard key={text} text={text} label={style}
        tone={['Dark','Aesthetic'].includes(style) ? 'violet' : style === 'Tryhard' ? 'red' : 'cyan'} />)}
    </div>
  </section>;
}
