import React, { useMemo, useEffect } from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import SeoHead from '@/seo/SeoHead.jsx';
import { getTopicHubBySlug } from '../seo/programmatic/hubs.js';
import { ArrowUpRight, Compass } from 'lucide-react';
import { clusterTone } from '@/components/clusterTone.js';
import '@/components/name-clusters.css';

function HubLinks({ block }) {
  const title = block.title;
  return <section className="tn-hub-links" aria-label={title}>
    <h2><Compass aria-hidden="true"/>{title}</h2>
    <div>
      {block.links.map(link => {
        const [game, style] = link.slug.split('/');
        return <Link key={link.slug} to={`/${link.slug}`} className="tn-neon-card" data-tone={clusterTone(style || game)}>
          <span>
            {link.isHub ? link.title : <>
              {['cod', 'cs2', 'gta-rp', 'lol'].includes(game) ? game.replaceAll('-', ' ').toUpperCase() : game.replaceAll('-', ' ')}{' '}
              <small>{style?.replaceAll('-', ' ')}</small>
            </>}
          </span>
          <ArrowUpRight aria-hidden="true"/>
        </Link>;
      })}
    </div>
  </section>;
}

const TopicHubPage = ({ hubSlug }) => {
  const { pathname } = useLocation();

  const hub = useMemo(() => getTopicHubBySlug(hubSlug), [hubSlug]);

  useEffect(() => {
    if (hub) window.scrollTo(0, 0);
  }, [pathname, hub]);

  if (!hub) return <Navigate to="/404" replace />;

  const canonicalPath = `/${hub.slug}`;

  return (
    <>
      <SeoHead
        title={hub.title}
        description={hub.description}
        path={canonicalPath}
        ogType="article"
        jsonLd={hub.jsonLd || []}
      />

      <div className="tn-cluster tn-topic min-h-screen py-16 md:py-20 px-4 flex-grow">
        <div className="tn-cluster-content mx-auto">
          <header className="text-center mb-12 md:mb-14 space-y-5">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-dark-50 tracking-tight text-balance">
              {hub.h1}
            </h1>
            <p className="text-base sm:text-lg max-w-3xl mx-auto leading-relaxed text-slate-600 dark:text-dark-400">
              {hub.description}
            </p>
          </header>

          {hub.linkBlocks?.[0] && <HubLinks block={hub.linkBlocks[0]}/>}

          <div className="tn-guides space-y-8 md:space-y-10 mb-14 md:mb-16">
            {hub.sections.map((sec, i) => (
              <section
                key={i}
                className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl p-6 md:p-10 hover:border-slate-300 dark:hover:border-dark-600 transition-colors shadow-refined"
              >
                <h2 className="text-xl md:text-2xl font-semibold text-slate-900 dark:text-dark-50 mb-4 md:mb-6">
                  {sec.title}
                </h2>
                {Array.isArray(sec.content) ? (
                  <ul className="space-y-3 list-disc pl-5 text-slate-700 dark:text-dark-300 leading-relaxed">
                    {sec.content.map((p, j) => (
                      <li key={j}>{p}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-700 dark:text-dark-300 leading-relaxed">{sec.content}</p>
                )}
              </section>
            ))}
          </div>

          {hub.linkBlocks?.slice(1).map(block => <HubLinks key={block.title} block={block}/>)}

          {hub.faqs && hub.faqs.length > 0 && (
            <div className="border-t border-slate-200 dark:border-dark-700 pt-12 md:pt-16">
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-dark-50 mb-8 text-center">
                Frequently asked questions
              </h2>
              <div className="space-y-3 max-w-4xl mx-auto">
                {hub.faqs.map((faq, i) => (
                  <details
                    key={i}
                    className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl p-5 md:p-6 hover:border-slate-300 dark:hover:border-dark-600 transition-colors"
                  >
                    <summary className="cursor-pointer select-none font-semibold text-slate-900 dark:text-dark-50 text-base md:text-lg">
                      {faq.question}
                    </summary>
                    <div className="mt-3 text-slate-700 dark:text-dark-300 leading-relaxed">{faq.answer}</div>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default TopicHubPage;
