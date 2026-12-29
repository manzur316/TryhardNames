import React from 'react';
import { GamerNamesLayout } from '../components/GamerNamesLayout.jsx';

export const GamerNamesPage = () => {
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
      description="Pick a style and try 12 gamertags for console or PC."
      seoTitle="Gamer Names Generator – Gamertags for PC, Xbox & PlayStation | TryhardNames"
      seoDescription="Cross-platform gamer name ideas: cool, funny, pro and edgy styles. Build a consistent alias for Discord, Steam, consoles and social profiles."
      faqs={faqs}
      category="all"
      categories={categories}
      featuredTitle="Featured Gamer Names"
      exampleTitle="Gamer Name Examples"
    >
      <h2>Gamer Name Generator - Create Unique Gaming Usernames</h2>
      <p>Build a consistent and recognizable identity across the entire gaming landscape. Whether you are chatting on Discord, streaming on Twitch, or climbing the ranks on Steam, a strong gamer name is your universal identifier. Our generator helps you craft a gamertag that translates perfectly across all platforms and communities.</p>
      <h2>Turn a gamertag into a clan name</h2>
      <p>Start with a name your team likes, such as FrostRelay. Keep Frost as the shared word and try Frost Circuit, Frost Watch or Frost Union. For matching player names, shorten the clan to a prefix: FCVale, FCEcho and FCRune. Read the roster aloud to make sure everyone has a distinct callout.</p>
      <p>A high-quality gamer name needs to be versatile. It should be easy to pronounce over voice communications, memorable enough for teammates to recall days later, and unique enough to be available across multiple services. Avoiding excessive numbers and complex spellings ensures your identity remains strong wherever you play.</p>
    </GamerNamesLayout>
  );
};
