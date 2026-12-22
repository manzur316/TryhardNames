import React from 'react';
import SeoHead from '@/seo/SeoHead.jsx';
import { faqPageSchema, homeSchemas } from '@/seo/schema.js';
import { HOME_PAGE_FAQS } from '@/seo/data/homeFaqs.js';
import ExploreSection from '@/components/identity/ExploreSection.jsx';
import AdPlaceholderZone from '@/components/AdPlaceholderZone.jsx';
import TrendingNamesSection from '@/components/TrendingNamesSection.jsx';
import { ArrowUpRight, Contact, Trophy, Users } from 'lucide-react';
import PopularToolsSection from '@/components/PopularToolsSection.jsx';
import { Link } from 'react-router-dom';
import HeroIdentitySection from '@/components/identity/HeroIdentitySection.jsx';
import { communityEnabled } from '../config/communityRelease.js';

const HomePage = () => {
  const examples = [
    'ShadowNinja',
    'PhantomKing',
    'VortexStrike',
    'NeonGhost',
    'CrimsonBlade',
    'SilentHunter',
    'ThunderStorm',
    'IceWizard',
  ];


  const trendingStyles = [
    { label: 'Tryhard', to: '/roblox-names/tryhard' },
    { label: 'Cool', to: '/gamer-names/cool' },
    { label: 'Funny', to: '/roblox-names/funny' },
    { label: 'Aesthetic', to: '/roblox-names/aesthetic' },
    { label: 'Pro', to: '/gamer-names/pro' },
    { label: 'Edgy', to: '/gamer-names/edgy' },
  ];

  const popularGames = [
    { label: 'Valorant', to: '/valorant/sweaty' },
    { label: 'Fortnite', to: '/fortnite/tryhard' },
    { label: 'Call of Duty', to: '/cod/sweaty' },
    { label: 'Counter-Strike 2', to: '/cs2/pro' },
    { label: 'League of Legends', to: '/league-of-legends' },
  ];

  return (
    <div className="tn-home text-slate-900 dark:text-dark-300 flex-grow flex flex-col">
      <SeoHead
        title="Tryhard Names Generator | Gaming Names, Symbols & Stylish Text"
        description="Generate tryhard names for your favorite games, customize them with symbols and stylish text, and save your picks to use across gaming profiles."
        path="/"
        jsonLd={[...homeSchemas(), faqPageSchema(HOME_PAGE_FAQS)]}
      />

      <HeroIdentitySection />

      <AdPlaceholderZone position="top" />

      <ExploreSection games={popularGames} styles={trendingStyles}/>
      <TrendingNamesSection />

      <section className="container mx-auto max-w-6xl px-4">
        <PopularToolsSection />
      </section>

      <section className="container mx-auto max-w-6xl px-4">
        <section className="tn-community-links" aria-label="Gaming community">
          {[
            ...(communityEnabled ? [[Users,'Discover players','/players'],[Trophy,'Leaderboards','/leaderboards']]
              : [[Users,'Gaming Passport','/gaming-passport'],[Trophy,'Competitive names','/competitive-gamer-names']]),
            [Contact,'Gamer bio generator','/gamer-bio-generator']
          ].map(([Icon,label,path]) =>
            <Link key={path} to={path}><Icon aria-hidden="true"/>{label}<ArrowUpRight aria-hidden="true"/></Link>)}
        </section>
      </section>

      <section className="tn-home-guide mt-16 w-full max-w-6xl mx-auto px-4 pb-20">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 text-slate-900 dark:text-dark-50 tracking-tight">
          Gaming identity utilities
        </h2>
        <p className="text-slate-700 dark:text-dark-300 mb-4 leading-relaxed">
          Start with a name you like. Add symbols or numbers, check your game’s naming rules, then copy the result. Save a few alternatives in case your first choice is taken.
        </p>

        <h2 className="text-xl font-semibold mb-4 text-slate-900 dark:text-dark-50 mt-10">Example handles</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-12">
          {examples.map((ex, i) => (
            <div
              key={i}
              className="p-3 bg-slate-100 dark:bg-dark-800 border border-slate-200/80 dark:border-dark-700 rounded-lg text-center text-slate-900 dark:text-dark-50 text-sm font-medium"
            >
              {ex}
            </div>
          ))}
        </div>

        <h2 className="text-xl font-semibold mb-6 text-slate-900 dark:text-dark-50">Frequently asked questions</h2>
        <div className="space-y-3 mb-12 tn-questions">
          {HOME_PAGE_FAQS.map((faq, i) => (
            <details key={i}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-dark-800">
          <h2 className="text-xl font-semibold mb-4 text-slate-900 dark:text-dark-50">Go deeper</h2>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/roblox-names"
              className="px-5 py-2.5 rounded-lg font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors"
            >
              Roblox names
            </Link>
            <Link
              to="/gamer-names"
              className="px-5 py-2.5 rounded-lg font-medium border border-slate-300 dark:border-dark-600 text-slate-900 dark:text-dark-50 hover:bg-slate-100 dark:hover:bg-dark-900 transition-colors"
            >
              Gamer names
            </Link>
          </div>
        </div>
      </section>

      <AdPlaceholderZone position="bottom" />
    </div>
  );
};

export default HomePage;
