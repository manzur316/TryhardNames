import React from 'react';
import BioCard from './BioCard.jsx';

const examples = [
  { text: "★ Ranked Demon ★ | No excuses, just results. 💀", style: "Tryhard" },
  { text: "🌙 lost in the digital world 🌙", style: "Aesthetic" },
  { text: "I play on mute so I don't hear the haters. 🤫", style: "Funny" },
  { text: "Esports Athlete 🏆 | Victory is the only option.", style: "Competitive" },
  { text: "🖤 shadows only 🖤", style: "Dark" },
  { text: "Gamer | Creator | Always Learning", style: "Minimal" },
  { text: "If you're reading this, you're already in my crosshairs. 🎯", style: "Tryhard" },
  { text: "pixelated dreams & neon nights ✨", style: "Aesthetic" }
];

export default function TrendingBiosSection() {
  return <section>
    <h2>Bios by style</h2>
    <div className="tn-bio-list">
      {examples.map(({ text, style }) => <BioCard key={text} text={text} label={style}
        tone={['Dark','Aesthetic'].includes(style) ? 'violet' : style === 'Tryhard' ? 'red' : 'cyan'} />)}
    </div>
  </section>;
}
