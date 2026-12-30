import React from 'react';
import { Link } from 'react-router-dom';
import { RobloxNamesLayout } from '../components/RobloxNamesLayout.jsx';

export const RobloxNamesAestheticPage = () => {
  const faqs = [
    { q: 'What is a soft Roblox name for a pastel avatar?', a: 'Try PixelPetal for a pink outfit or MintPark for a green one. To keep the same name through outfit changes, use a place like LilacStudio.' },
    { q: 'How can I make matching aesthetic usernames?', a: 'Choose one shared setting and give each friend a different detail. MintPark, CoralPark and LilacPark make a set without repeating the first word.' },
    { q: 'Does the generator check Roblox availability?', a: 'No. Check your choice on Roblox. If HoneyBrick is taken, try HoneyTower or PearlBrick before adding digits.' },
  ];

  return (
    <RobloxNamesLayout
      title="Aesthetic Roblox Name Generator"
      description="Soft usernames for pastel outfits, cozy builds and roleplay characters."
      seoTitle="Aesthetic Roblox Name Generator - Soft &amp; Cute Ideas | TryhardNames"
      seoDescription="Generate aesthetic Roblox names for your avatar. Explore soft color pairs, matching usernames for friends and ideas like PixelPetal, MintPark and HoneyBrick."
      faqs={faqs}
      category="aesthetic"
      featuredTitle="Featured Aesthetic Roblox Names"
      exampleTitle="Aesthetic Roblox Name Examples"
    >
      <h2>From an outfit to a username</h2>
      <p>A lilac sweater and a tiny paintbrush suggest LilacStudio. Keep Studio for a builder and change the color to match a new outfit. For a character who lives in the city, change the setting instead: LilacPlaza or LilacTower.</p>
      <h2>One theme, two spellings</h2>
      <p>PixelPetal makes both words easy to spot. For a softer look, compare it with <Link to="/roblox/aesthetic">lowercase aesthetic usernames</Link>. For a character who needs a surname, explore <Link to="/roblox/rp">Roblox RP names</Link>.</p>
    </RobloxNamesLayout>
  );
};
