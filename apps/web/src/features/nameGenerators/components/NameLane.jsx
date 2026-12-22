import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Gamepad2, Type } from 'lucide-react';
import SeoHead from '@/seo/SeoHead.jsx';
import { faqPageSchema } from '@/seo/schema.js';
import { NamesGrid, TrendingNames } from '@/core/components/index.js';
import { getCategoriesForType, getNamesByCategory } from '../services/nameGeneratorService.js';
import { useNameGenerator } from '../hooks/useNameGenerator.js';
import { NameGeneratorWidget } from './NameGeneratorWidget.jsx';
import './nameLane.css';

const toneFor = category => {
  if (['edgy', 'tryhard'].includes(category)) return 'red';
  if (['funny', 'aesthetic'].includes(category)) return 'violet';
  return 'cyan';
};

export function NameLane({
  type, category, title, description, seoTitle, seoDescription, faqs, categories,
  trendingNames, trendingTitle, exampleNames, exampleTitle, children,
}) {
  const { pathname } = useLocation();
  const { generatedNames, isGenerating, error, generateNames } = useNameGenerator(type, category);
  const links = [{ id: 'all', title: 'All Names' }, ...getCategoriesForType(type)];
  const styles = links.slice(1).map(style => ({ ...style, names: getNamesByCategory(type, style.id) }));
  const base = '/' + type + '-names';
  const isRoblox = type === 'roblox';
  const count = 12;
  useEffect(() => { generateNames(count); }, [generateNames]);
  const getStyle = name => {
    const style = styles.find(item => category === 'all' ? item.names.includes(name) : item.id === category);
    return { label: style?.title || (isRoblox ? 'Roblox' : 'Gamer'), tone: toneFor(style?.id), path: pathname };
  };

  return (
    <div className="tn-lane">
      <SeoHead title={seoTitle || title + ' | TryhardNames'} description={seoDescription || description} path={pathname}
        jsonLd={faqs?.length ? [faqPageSchema(faqs.map(({q,a}) => ({question:q, answer:a})))] : []} />
      <header className="tn-lane-intro">
        <h1>{title}</h1>
        <p>{description}</p>
        <nav aria-label={isRoblox ? 'Roblox name styles' : 'Gamer name styles'}>
          {links.map(({ id, title: label }) => (
            <NavLink key={id} end to={id === 'all' ? base : base + '/' + id}>{label}</NavLink>
          ))}
        </nav>
      </header>
      <NameGeneratorWidget key={category} type={type} category={category} generatedNames={generatedNames}
        isGenerating={isGenerating} onGenerate={generateNames} defaultCount={count} error={error} getStyle={getStyle} />
      <TrendingNames title={trendingTitle} names={trendingNames} maxItems={6} />
      <NamesGrid title={exampleTitle} names={exampleNames} getStyle={getStyle} />

      {categories && <section>
        <h2>Browse Categories</h2>
        <div className="tn-lane-categories">
          {categories.map(cat => (
            <Link className="tn-neon-card" key={cat.link} to={cat.link} data-tone={toneFor(cat.title.toLowerCase())}>
              <strong>{cat.title} Names <ArrowRight aria-hidden="true" /></strong>
              <span>{cat.desc}</span>
            </Link>
          ))}
        </div>
      </section>}

      <article className="tn-lane-guide">
        {children}
        <h2>Frequently Asked Questions</h2>
        {faqs.map(({q,a}) => (
          <details key={q}>
            <summary>{q}<ChevronDown aria-hidden="true" /></summary>
            <p>{a}</p>
          </details>
        ))}
      </article>
      <nav className="tn-lane-related" aria-label="Related tools">
        <Link to={isRoblox ? '/gamer-names' : '/roblox-names'}>
          <Gamepad2 aria-hidden="true" />{isRoblox ? 'Gamer Names' : 'Roblox Names'}<ArrowRight aria-hidden="true" />
        </Link>
        <Link to="/stylish-text-generator"><Type aria-hidden="true" />Stylish Text<ArrowRight aria-hidden="true" /></Link>
      </nav>
      {isRoblox && <p className="tn-lane-note">Not affiliated with or endorsed by Roblox Corporation.</p>}
    </div>
  );
}
