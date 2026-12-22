import React from 'react';
import { RobloxNamesLayout } from '../components/RobloxNamesLayout.jsx';

export const RobloxNamesPage = () => {
  const trendingNames = ['ShadowNinja', 'NeonGhost', 'FrostBite', 'CyberNinja', 'VoidWalker', 'CrimsonStrike'];
  const exampleNames = [
    'ShadowNinja', 'PhantomKing', 'VortexStrike', 'NeonGhost',
    'CrimsonBlade', 'SilentHunter', 'ThunderStorm', 'IceWizard'
  ];

  const categories = [
    { title: 'Cool', desc: 'Edgy and awesome names that stand out in any server.', link: '/roblox-names/cool' },
    { title: 'Funny', desc: 'Hilarious names guaranteed to make other players laugh.', link: '/roblox-names/funny' },
    { title: 'Aesthetic', desc: 'Pleasing, soft, and stylish names for a chill vibe.', link: '/roblox-names/aesthetic' },
    { title: 'Tryhard', desc: 'Sweaty and competitive names for serious players.', link: '/roblox-names/tryhard' }
  ];

  const faqs = [
    { q: 'Can I change my Roblox username?', a: 'Yes, you can change your Roblox username through your account settings. However, while creating an account is free, changing an existing username costs 1,000 Robux. This makes it crucial to pick a name you truly love from the start.' },
    { q: 'Are there username restrictions on Roblox?', a: 'Roblox has strict content moderation to maintain a safe environment. Usernames cannot contain profanity, personal information, or inappropriate references. They must also consist only of alphanumeric characters and a single underscore.' },
    { q: 'How long can a Roblox username be?', a: 'A Roblox username must be between 3 and 20 characters long. We recommend aiming for 5 to 12 characters, as shorter names are easier for other players to read quickly during fast-paced gameplay and look cleaner on leaderboards.' }
  ];

  return (
    <RobloxNamesLayout
      title="Roblox Names Generator"
      description="Discover the perfect Roblox username. Browse through our curated categories to find a name that matches your gaming style."
      seoTitle="Roblox Names Generator – Unique Usernames, Styles & Ideas | TryhardNames"
      seoDescription="Roblox username ideas for competitive and aesthetic styles. Browse cool, funny, tryhard and aesthetic lanes — free, fast, copy-ready tags."
      faqs={faqs}
      category="all"
      categories={categories}
      trendingNames={trendingNames}
      trendingTitle="Trending Roblox Names"
      exampleNames={exampleNames}
      exampleTitle="Popular Roblox Name Examples"
    >
      <h2>Roblox Name Generator - Create Unique Usernames</h2>
      <p>Navigate the massive ecosystem of Roblox with a username that captures your unique style. Because Roblox hosts millions of active players across thousands of distinct experiences, securing a memorable and available name requires creativity. Our generator is optimized specifically for Roblox's platform culture, helping you bypass the frustration of "username already taken" errors.</p>
      <h2>What are Roblox names?</h2>
      <p>Roblox names serve as your permanent digital identity across the entire platform. Unlike display names which can be changed frequently and duplicated, your actual username is entirely unique to you. It appears in the player list, above your avatar in classic games, and is required for friends to search and add your profile.</p>
      <p>Because the platform encompasses everything from intense first-person shooters to relaxing life simulators, Roblox usernames often reflect a player's primary gaming interests. A highly competitive player might choose a sharp, aggressive name, while a roleplay enthusiast might opt for something softer and more aesthetic. Understanding these subcultures is key to picking the right identity.</p>
    </RobloxNamesLayout>
  );
};
