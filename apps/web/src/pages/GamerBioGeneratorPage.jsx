import React from 'react';
import { Link } from 'react-router-dom';
import GamerBioGenerator from '@/components/GamerBioGenerator.jsx';
import GamerBioPageSEOContent from '@/components/GamerBioPageSEOContent.jsx';
import GamerBioFAQSection from '@/components/GamerBioFAQSection.jsx';
import TrendingBiosSection from '@/components/TrendingBiosSection.jsx';
import RecentlyGeneratedBios from '@/components/RecentlyGeneratedBios.jsx';
import MostCopiedBiosSection from '@/components/MostCopiedBiosSection.jsx';
import BuildYourIdentitySection from '@/components/BuildYourIdentitySection.jsx';
import './player-library.css';
import SeoHead from '@/seo/SeoHead.jsx';

const GamerBioGeneratorPage = () => {
  return (
    <>
    <SeoHead
      toolName="Gamer Bio Generator"
      title="Gamer Bio Generator – Discord, Twitch & Social Bios | TryhardNames"
      description="Short gaming bios for Discord, Twitch, and profiles—tryhard, aesthetic, and clean tones with copy-ready lines."
      path="/gamer-bio-generator"
    />
    <div className="tn-library tn-bios">
      <header>
        <h1>Gamer Bio Generator</h1>
        <p>Create tryhard and aesthetic bios for Discord, Twitch and your gaming profiles.</p>
      </header>
      <section id="generator" aria-label="Create a bio">
        <GamerBioGenerator />
        <p className="tn-kit-link">Pair your bio with your handle in the <Link to="/gaming-passport#gp-alias">Identity Kit →</Link></p>
      </section>
      <div className="tn-bio-gallery">
        <TrendingBiosSection />
        <RecentlyGeneratedBios />
        <MostCopiedBiosSection />
      </div>

      {/* SEO Content */}
      <section className="container mx-auto px-4 py-10">
        <GamerBioPageSEOContent />
      </section>

      <div className="w-full h-px bg-dark-700 max-w-6xl mx-auto"></div>

      {/* FAQ Section */}
      <section className="container mx-auto px-4 py-10">
        <GamerBioFAQSection />
      </section>

      <div className="w-full h-px bg-dark-700 max-w-6xl mx-auto"></div>

      {/* Related Tools */}
      <section className="container mx-auto px-4 py-10">
        <BuildYourIdentitySection />
      </section>
    </div>
    </>
  );
};

export default GamerBioGeneratorPage;
