import React from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '@/seo/SeoHead.jsx';
import AdSlot from '@/components/ads/AdSlot.jsx';
import { faqPageSchema } from '@/seo/schema.js';
import HeroIdentitySection from '@/components/identity/HeroIdentitySection.jsx';

const source = { sourcePath: '/free-fire-tryhard-names', sourceLabel: 'Free Fire Names' };
const examples = [
  ['First into a fight', 'RushTempo, FlareTap, PeakDash', 'Lead with a quick sound. RushTempo cuts through voice chat even when a teammate shortens it to Rush.'],
  ['Cover and support', 'GlooVale, CoverMint, QuietWall', 'Pair a familiar piece of cover with an unexpected ending. GlooVale is easier to call out than a string of numbers after Gloo.'],
  ['Short solo tags', 'Ruvo, Firo, Yara', 'Try two syllables if you switch between solo and squad play. Read each tag aloud before you settle on one.'],
  ['Matching guild names', 'VXFlare, VXMint, VXRuvo', 'Keep the prefix identical and vary the first sound after it. Flare, Mint and Ruvo stay distinct even without the guild tag.'],
];
const questions = [
  { question: 'Are these Free Fire names available?',
    answer: 'Only the game can confirm that. TryhardNames does not check the player registry or change your nickname. Check the spelling and any rename cost in the game before confirming.' },
  { question: 'How can I make a taken name my own?',
    answer: 'Keep the part your squad already calls you. If PeakDash is taken and everyone says Dash, try CapeDash or VXDash instead of changing every letter.' },
  { question: 'Can I add symbols to a Free Fire nickname?',
    answer: 'Keep a plain version first. Test one separator at a time in the game preview. If it appears as a box or the game rejects it, switch back to the plain version.' },
];

export default function FreeFireNamesPage() {
  return <div className="tn-home text-slate-900 dark:text-dark-300">
    <SeoHead
      title="Free Fire Tryhard Names & Nickname Generator | TryhardNames"
      description="Generate Free Fire nicknames by style and length. Compare short solo names, matching guild tags and squad callouts, then copy or save your favorites."
      path={source.sourcePath}
      jsonLd={[faqPageSchema(questions)]}
    />
    <HeroIdentitySection game="free-fire" source={source}
      title="Free Fire tryhard names" intro="Short nicknames for solo runs, squads and guilds."
      example={{ base: 'GlooShift', digits: '27', symbol: '' }}/>
    <div className="mx-auto w-full max-w-4xl px-5 pb-16 space-y-10">
      <section>
        <h2 className="text-2xl font-bold mb-3 dark:text-white">Free Fire nickname ideas by play style</h2>
        <p className="leading-7">A name has two jobs in a squad: it has to stand out on a small screen and sound different from the other three names in a callout. Here are four ways to test both.</p>
        <dl className="mt-5 divide-y divide-slate-300 dark:divide-slate-700">
          {examples.map(([role, names, tip]) => <div key={role} className="grid sm:grid-cols-3 gap-2 py-5">
            <dt className="font-semibold dark:text-white">{role}</dt>
            <dd className="sm:col-span-2 leading-7">
              <strong className="block text-teal-800 dark:text-cyan-300">{names}</strong>{tip}
            </dd>
          </div>)}
        </dl>
      </section>
      <section>
        <h2 className="text-xl font-bold mb-3 dark:text-white">A four-player roster test</h2>
        <p className="leading-7">Put VXFlare, VXFlash, VXFlick and VXFrost side by side. They look coordinated, but three start with the same sound. Keep VXFlare and swap the others for VXMint, VXRuvo and VXCape. Now each player has a different first syllable and the guild still has a shared identity.</p>
      </section>
      <AdSlot />
      <section className="tn-questions">
        <h2 className="text-xl font-bold mb-4 dark:text-white">Frequently asked questions</h2>
        {questions.map(({ question, answer }) => <details key={question} className="mb-3">
          <summary>{question}</summary><p>{answer}</p>
        </details>)}
      </section>
      <nav aria-label="Related name tools" className="flex flex-wrap gap-5 font-semibold underline underline-offset-4">
        <Link to="/nickname-symbols">Nickname symbols</Link>
        <Link to="/stylish-text-generator">Stylish text</Link>
        <Link to="/gamer-names">More gamer names</Link>
      </nav>
      <p className="text-sm">TryhardNames is an independent tool and is not affiliated with Garena.</p>
    </div>
  </div>;
}
