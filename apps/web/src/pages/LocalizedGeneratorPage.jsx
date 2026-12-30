import React from 'react';
import SeoHead from '../seo/SeoHead.jsx';
import { faqPageSchema } from '../seo/schema.js';
import { collectionBases } from '../utils/nameCatalog.js';
import HeroIdentitySection, { NameList } from '../components/identity/HeroIdentitySection.jsx';
import { firstPick } from '../components/identity/generatorModel.js';
import { generatorLabels } from '../components/identity/generatorLabels.js';
import { guides } from './localizedGuides.js';

export default function LocalizedGeneratorPage({ route: { lang, path, paths, key } }) {
  const guide = guides[lang];
  const { title, intro, description, heading, tip, questions, names } = guide[key];
  const slug = paths.en.slice(1);
  const [game, keyword] = ['free-fire', 'roblox'].includes(key) ? [key, ''] : slug.split('/');
  const picks = names ? names.split(' ') : collectionBases(slug);
  const source = { sourcePath: path, sourceLabel: title };
  const t = generatorLabels[lang];
  const faq = questions.map(([question, answer]) => ({ question, answer }));

  return <div lang={lang} className="tn-home tn-local flex-grow">
    <SeoHead toolName={title} title={title + ' | TryhardNames'} description={description} path={path} lang={lang}
      jsonLd={[{ ...faqPageSchema(faq), inLanguage: lang }]} />
    <HeroIdentitySection title={title} intro={intro} game={game} keyword={keyword} t={t}
      source={source} example={{ ...firstPick, base: picks[0] }} />
    <div className="tn-generator-hero tn-local-guide">
      <section className="tn-more">
        <h2>{guide.examples}</h2>
        <NameList names={picks} source={source} t={t} />
      </section>
      <section>
        <h2>{heading}</h2>
        <p>{tip}</p>
      </section>
      <section>
        <h2>{guide.faq}</h2>
        {faq.map(({ question, answer }) => <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>)}
      </section>
    </div>
  </div>;
}
