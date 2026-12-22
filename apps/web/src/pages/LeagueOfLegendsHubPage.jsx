import './infoPages.css';
import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SeoHead from '@/seo/SeoHead.jsx';
import { faqPageSchema } from '@/seo/schema.js';
import {
  LOL_HUB_PATH,
  LOL_IDENTITY_LANES,
  LOL_HUB_SECTIONS,
  LOL_HUB_FAQS,
} from '@/seo/leagueOfLegends/lolIdentityHub.js';

const jsonLd = [faqPageSchema(LOL_HUB_FAQS.map((f) => ({ question: f.question, answer: f.answer })))];

export default function LeagueOfLegendsHubPage() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <SeoHead
        title="League of Legends Summoner Names — Identity Hub | TryhardNames"
        description="Explore LoL-native summoner name lanes: pro minimal, sweaty ranked, clean and Korean-inspired handles, aesthetic and funny—curated identity, not generic generator spam."
        path={LOL_HUB_PATH}
        ogType="article"
        jsonLd={jsonLd}
      />

      <div className="tn-info tn-lanes min-h-screen">
        <div className="relative border-b border-slate-200/90 dark:border-dark-800">

          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-16 md:py-20 text-center space-y-6">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-600 dark:text-dark-400">
              Identity universe
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-[-0.035em] leading-tight text-slate-950 dark:text-dark-50 text-balance">
              League of Legends summoner identity
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-dark-300 max-w-2xl mx-auto leading-relaxed font-medium text-balance">
              Pick a lane that matches how you want to be read in client, lobby, and op.gg—then explore patterns,
              examples, and a generator grounded in that lane.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/league-of-legends/pro"
                className="tn-info-action"
              >
                Start with pro minimal
              </Link>
              <Link
                to="/nickname-symbols"
                className="tn-info-action tn-secondary"
              >
                Symbols for tags
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-12">
          <section>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-dark-50 mb-6 text-center md:text-left">
              Identity lanes
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {LOL_IDENTITY_LANES.map((lane, index) => (
                <Link
                  key={lane.slug}
                  to={`${LOL_HUB_PATH}/${lane.slug}`}
                  className="tn-neon-card p-6"
                  data-tone={['cyan', 'violet', 'red'][index % 3]}
                >
                  <h3 className="text-lg font-bold text-slate-900 dark:text-dark-50 group-hover:text-slate-700 dark:group-hover:text-dark-100">
                    {lane.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-dark-400 leading-relaxed">{lane.blurb}</p>
                  <p className="mt-3 text-xs font-semibold text-slate-500 dark:text-dark-500">
                    Explore lane →
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {LOL_HUB_SECTIONS.map((sec) => (
            <section
              key={sec.title}
              className="tn-info-panel"
            >
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-dark-50 mb-4">{sec.title}</h2>
              <ul className="space-y-3 list-disc pl-5 text-slate-700 dark:text-dark-300 leading-relaxed">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </section>
          ))}

          <section className="border-t border-slate-200 dark:border-dark-800 pt-12">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-dark-50 mb-6 text-center">
              Frequently asked questions
            </h2>
            <div className="space-y-3 max-w-3xl mx-auto">
              {LOL_HUB_FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="tn-info-panel"
                >
                  <summary className="cursor-pointer font-semibold text-slate-900 dark:text-dark-50">
                    {faq.question}
                  </summary>
                  <p className="mt-3 text-slate-700 dark:text-dark-300 text-sm leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="text-center pb-8">
            <p className="text-sm text-slate-600 dark:text-dark-400 mb-4">
              Cross-game competitive context
            </p>
            <Link
              to="/competitive-gamer-names"
              className="text-sm font-semibold text-slate-900 dark:text-dark-100 underline-offset-4 hover:underline"
            >
              Competitive gamer names hub
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
