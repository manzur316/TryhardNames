import React from 'react';
import { Link } from 'react-router-dom';
import { CopyButton } from '@/core/components/index.js';
import { RobloxNamesLayout } from '../components/RobloxNamesLayout.jsx';

export const RobloxNamesAestheticPage = () => {
  const faqs = [
    { q: 'What is a soft Roblox name for a pastel avatar?', a: 'Try PixelPetal for a pink outfit or MintPark for a green one. To keep the same name through outfit changes, use a place like LilacStudio.' },
    { q: 'How can I make matching usernames for three friends?', a: 'Keep the same ending and give each player a different first syllable. MintPark, CoralPark and LilacPark still sound distinct when called out in chat.' },
    { q: 'Does the generator check Roblox availability?', a: 'No. Check your choice on Roblox. If HoneyBrick is taken, try HoneyTower or PearlBrick before adding digits.' },
  ];

  return (
    <RobloxNamesLayout
      title="Aesthetic Roblox Name Generator"
      description="Try PixelPetal for a pastel avatar or HoneyBrick for a cozy builder."
      seoTitle="Aesthetic Roblox Name Generator - Soft &amp; Matching Names"
      seoDescription="Generate soft Roblox usernames for pastel avatars and cozy builds. Copy a solo name like LilacStudio or pick a matching pair like MintPlaza and PeachPlaza."
      faqs={faqs}
      category="aesthetic"
      featuredTitle="Featured Aesthetic Roblox Names"
      exampleTitle="Aesthetic Roblox Name Examples"
    >
      <h2>Matching aesthetic Roblox names for two friends</h2>
      <p>Share a setting and pick a color each. If one name is taken, swap Plaza for Studio on both names to keep the pair together.</p>
      <div className="my-4 grid gap-3 sm:grid-cols-2" role="group" aria-label="Matching Roblox usernames">
        {['MintPlaza', 'PeachPlaza', 'MintStudio', 'PeachStudio'].map(name => (
          <CopyButton key={name} text={name} label={name} showText className="h-auto" />
        ))}
      </div>
      <p>For more matching pairs, try the <Link className="font-semibold underline" to="/duo-name-generator">duo name generator</Link>.</p>
      <h2>From an outfit to a username</h2>
      <p>A lilac sweater and a paintbrush suggest LilacStudio. For a city roleplay character, keep the color and change the setting to LilacTower. For a full character name, try <Link to="/roblox/rp">Roblox RP names</Link>.</p>
      <p>Prefer a softer spelling without capital letters? Compare <Link to="/roblox/aesthetic">lowercase aesthetic usernames</Link>.</p>
    </RobloxNamesLayout>
  );
};
