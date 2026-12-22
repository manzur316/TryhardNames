import React from 'react';
import { GamerNamesLayout } from '../components/GamerNamesLayout.jsx';

export const GamerNamesEdgyPage = () => {
  const trendingNames = ['VoidReaper', 'ShadowDemon', 'AbyssalKnight', 'CrimsonWraith', 'SoulEater', 'DarkVortex'];
  const exampleNames = [
    'PhantomLord', 'BloodMoon', 'DarkKnight', 'ShadowKing',
    'FrostBite', 'CyberNinja', 'NeonPulse', 'VoidWalker'
  ];

  const faqs = [
    { q: 'Are edgy names considered "tryhard"?', a: 'They can be! Edgy names often overlap with tryhard names because both aim to project skill and dominance. However, edgy names focus more on dark aesthetics rather than pure competitive branding.' },
    { q: 'Can an edgy name be too offensive?', a: 'Yes. While you want to sound dangerous, avoid crossing the line into terms that violate a game\'s Terms of Service (like hate speech or extreme violence). Stick to fantasy and sci-fi darkness.' },
    { q: 'What games are best for edgy names?', a: 'Edgy names fit perfectly in competitive shooters (Valorant, CS:GO), battle royales (Apex Legends, Warzone), and dark fantasy MMOs or RPGs.' }
  ];

  return (
    <GamerNamesLayout
      title="Edgy Gamer Names"
      description="Dark, intimidating, and fierce names to strike fear into opponents."
      seoTitle="Edgy Gamer Names – Dark & Intimidating Gamertags | TryhardNames"
      seoDescription="Edgy gamertag ideas with dark-fantasy energy—still safe for platform rules. Best fits for FPS, BR and ranked grind accounts."
      faqs={faqs}
      category="edgy"
      trendingNames={trendingNames}
      trendingTitle="Trending Edgy Gamer Names"
      exampleNames={exampleNames}
      exampleTitle="Edgy Gamer Name Examples"
    >
      <h2>Edgy Gamer Names - Bold Gaming Usernames</h2>
      <p>Strike fear into the hearts of your opponents before the match even begins. Edgy gamer names are perfect for lone wolves, assassins, and players who prefer the shadows. These dark and intimidating usernames set a serious tone and let everyone know you're a dangerous adversary.</p>
      <h2>What are edgy gamer names?</h2>
      <p>Edgy gamer names utilize dark imagery, themes of destruction, shadows, or mythical monsters. They are designed to sound fierce, mysterious, and highly lethal, avoiding any humor or softness.</p>
      <p>Combine words like 'Void', 'Abyss', 'Reaper', or 'Shadow' with aggressive nouns like 'Blade', 'Soul', or 'Walker'. Keep the formatting clean—avoiding numbers helps maintain the serious, intimidating aesthetic.</p>
    </GamerNamesLayout>
  );
};
