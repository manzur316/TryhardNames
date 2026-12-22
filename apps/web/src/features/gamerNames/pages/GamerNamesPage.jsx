import React from 'react';
import { GamerNamesLayout } from '../components/GamerNamesLayout.jsx';

export const GamerNamesPage = () => {
  const trendingNames = ['ShadowAssassin', 'PhantomStrike', 'NeonBlade', 'VortexMaster', 'IceWolf', 'ThunderFury'];
  const exampleNames = [
    'SilentHunter', 'VoidKnight', 'CrimsonWraith', 'SoulEater',
    'DarkVortex', 'PhantomLord', 'BloodMoon', 'ZeroKelvin'
  ];

  const categories = [
    { title: 'Cool', desc: 'Sleek, memorable, and awesome gamertags for any platform.', link: '/gamer-names/cool' },
    { title: 'Funny', desc: 'Hilarious gamertags that will get a laugh in every lobby.', link: '/gamer-names/funny' },
    { title: 'Pro', desc: 'Clean, short, and professional names for competitive esports.', link: '/gamer-names/pro' },
    { title: 'Edgy', desc: 'Dark, intimidating, and fierce names to strike fear into opponents.', link: '/gamer-names/edgy' }
  ];

  const faqs = [
    { q: 'Should I use the same name on all gaming platforms?', a: 'Yes, maintaining consistency across Discord, Steam, Xbox, and PlayStation is highly recommended. It builds your personal brand and makes it significantly easier for friends to find and add you across different ecosystems.' },
    { q: 'What platforms should I prioritize when choosing a gamer name?', a: 'Prioritize the platforms where you spend the most time or plan to build an audience. Steam and Discord are usually the most important for PC gamers, while Xbox Live or PSN take priority for console players.' },
    { q: 'How do I check if my gamer name is available across multiple platforms?', a: 'Before committing to a name, manually search for it on your primary gaming clients and social media platforms (like Twitch and Twitter). If your exact name is taken, try adding a consistent, short prefix to secure it everywhere.' }
  ];

  return (
    <GamerNamesLayout
      title="Gamer Names Generator"
      description="Find the ultimate gamertag for Xbox, PlayStation, or PC gaming. Choose a category to get started."
      seoTitle="Gamer Names Generator – Gamertags for PC, Xbox & PlayStation | TryhardNames"
      seoDescription="Cross-platform gamer name ideas: cool, funny, pro and edgy styles. Build a consistent alias for Discord, Steam, consoles and social profiles."
      faqs={faqs}
      category="all"
      categories={categories}
      trendingNames={trendingNames}
      trendingTitle="Trending Gamer Names"
      exampleNames={exampleNames}
      exampleTitle="Popular Gamer Name Examples"
    >
      <h2>Gamer Name Generator - Create Unique Gaming Usernames</h2>
      <p>Build a consistent and recognizable identity across the entire gaming landscape. Whether you are chatting on Discord, streaming on Twitch, or climbing the ranks on Steam, a strong gamer name is your universal identifier. Our generator helps you craft a gamertag that translates perfectly across all platforms and communities.</p>
      <h2>What are gamer names?</h2>
      <p>Gamer names are universal identifiers that players use to represent themselves in the digital world. Unlike game-specific character names, a true gamertag is designed to be cross-platform functional. It serves as your primary alias for adding friends, joining guilds, and building a reputation in the broader gaming community.</p>
      <p>A high-quality gamer name needs to be versatile. It should be easy to pronounce over voice communications, memorable enough for teammates to recall days later, and unique enough to be available across multiple services. Avoiding excessive numbers and complex spellings ensures your identity remains strong wherever you play.</p>
    </GamerNamesLayout>
  );
};
