import React from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '@/seo/SeoHead.jsx';
import TrendingNamesSection from '@/components/TrendingNamesSection.jsx';

// Keep the existing names hub useful until the opt-in tables are available.
export default function NameHighlightsPage() {
  return <div className="tn-library">
    <SeoHead title="Gaming Name Leaderboards | TryhardNames" path="/leaderboards"
      description="Browse featured gaming names and explore competitive names by game." noIndex skipCanonical/>
    <header>
      <h1>Gaming name leaderboards</h1>
      <p>Player rankings are not live yet. Explore names for <Link to="/fortnite/tryhard">Fortnite</Link>,{' '}
        <Link to="/valorant/sweaty">Valorant</Link> or <Link to="/cod/sweaty">Call of Duty</Link>.</p>
    </header>
    <TrendingNamesSection/>
  </div>;
}
