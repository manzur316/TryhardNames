import React from 'react';
import { Link } from 'react-router-dom';
import { RobloxNamesLayout } from '../components/RobloxNamesLayout.jsx';

export const RobloxNamesTryhardPage = () => {
  const faqs = [
    { q: 'What makes a Roblox name sound competitive?', a: 'A short action word like Dash or Peek suggests a play style. Add a second word for contrast: DashScope sounds quick while PeekTempo suggests patience.' },
    { q: 'How do I choose a tryhard name that matches my actual skill level?', a: 'If you are still improving, avoid names that claim absolute dominance (like "AimGod"). Instead, opt for sharp, aggressive names that sound intimidating without making specific claims about your rank or accuracy.' },
    { q: 'Can I use a matching name with a teammate?', a: 'Pick different first words and a shared ending like Relay. AimRelay and DashRelay look like a pair but still have separate callouts. Check both spellings on Roblox.' }
  ];

  return (
    <RobloxNamesLayout
      title="Tryhard Roblox Name Generator"
      description="Competitive Roblox usernames for fast rounds, movement and teamwork."
      seoTitle="Tryhard Roblox Name Generator | TryhardNames"
      seoDescription="Generate competitive Roblox usernames, compare short callouts and find matching names for friends. Explore ideas for Rivals duels and obby speedruns."
      faqs={faqs}
      category="tryhard"
      featuredTitle="Featured Tryhard Roblox Names"
      exampleTitle="Tryhard Roblox Name Examples"
    >
      <h2>One nickname for two ways to play</h2>
      <p>Start with the action you enjoy most. For a timing duel, compare QuickParry and PeekTempo in <Link to="/roblox/rivals">Roblox Rivals names</Link>. For precise jumps, compare EdgeWrap and TimerCut in <Link to="/roblox/tryhard">obby and speedrun names</Link>.</p>
      <p>Playing both? Try a shared word like Dash. Pair it with Scope for a shooter, Tower for a course or Relay for a team name that travels between games.</p>
    </RobloxNamesLayout>
  );
};
