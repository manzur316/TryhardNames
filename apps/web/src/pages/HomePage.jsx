import React from 'react';
import SeoHead from '@/seo/SeoHead.jsx';
import { faqPageSchema, homeSchemas } from '@/seo/schema.js';
import { HOME_PAGE_FAQS } from '@/seo/data/homeFaqs.js';
import ExploreSection from '@/components/identity/ExploreSection.jsx';
import AdPlaceholderZone from '@/components/AdPlaceholderZone.jsx';
import TrendingNamesSection from '@/components/TrendingNamesSection.jsx';
import HeroIdentitySection from '@/components/identity/HeroIdentitySection.jsx';

const HomePage = () => {
  const trendingStyles = [
    { label: 'Tryhard', to: '/roblox-names/tryhard' },
    { label: 'Cool', to: '/gamer-names/cool' },
    { label: 'Funny', to: '/roblox-names/funny' },
    { label: 'Aesthetic', to: '/roblox-names/aesthetic' },
    { label: 'Pro', to: '/gamer-names/pro' },
    { label: 'Edgy', to: '/gamer-names/edgy' },
    { label: '3-letter', to: '/general/3-letter' },
    { label: '4-letter', to: '/general/4-letter' },
    { label: 'Anime', to: '/general/anime' },
  ];

  const popularGames = [
    { label: 'Valorant', to: '/valorant/sweaty' },
    { label: 'Fortnite', to: '/fortnite/tryhard' },
    { label: 'Call of Duty', to: '/cod/sweaty' },
    { label: 'Counter-Strike 2', to: '/cs2/cool' },
    { label: 'League of Legends', to: '/league-of-legends' },
    { label: 'Free Fire', to: '/free-fire-tryhard-names' },
  ];

  return (
    <div className="tn-home text-slate-900 dark:text-dark-300 flex-grow flex flex-col">
      <SeoHead
        toolName="Tryhard Name Generator"
        title="Tryhard Name Generator - Gaming Nicknames &amp; Gamertags"
        description="Generate tryhard names and gamertags for Roblox, Fortnite or CS2. Compare 10 ideas by style and base length, or choose Any game to add symbols."
        path="/"
        jsonLd={[...homeSchemas(), faqPageSchema(HOME_PAGE_FAQS)]}
      />

      <HeroIdentitySection title="Tryhard Name Generator"
        intro="Gaming nicknames, short usernames and gamertags for your next match." />

      <AdPlaceholderZone position="top" />

      <ExploreSection games={popularGames} styles={trendingStyles}/>
      <TrendingNamesSection />

      <section className="tn-home-guide mt-16 w-full max-w-6xl mx-auto px-4 pb-20">
        <h2 className="text-xl font-semibold mb-6 text-slate-900 dark:text-dark-50">Frequently asked questions</h2>
        <div className="space-y-3 mb-12 tn-questions">
          {HOME_PAGE_FAQS.map((faq, i) => (
            <details key={i}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <AdPlaceholderZone position="bottom" />
    </div>
  );
};

export default HomePage;
