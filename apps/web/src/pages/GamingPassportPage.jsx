import React from 'react';
import { Link } from 'react-router-dom';
import { communityEnabled } from '../config/communityRelease.js';
import SeoHead from '@/seo/SeoHead.jsx';
import '@/gaming-passport/intro.css';

const PassportWorkspace = React.lazy(() => import('@/gaming-passport/components/PassportWorkspace.jsx'));
const CommunityPanel = React.lazy(() => import('@/community/CommunityPanel.jsx'));

function PassportIntro() {
  return <header className="gp-public-intro" id={import.meta.env.SSR ? 'gp-alias' : undefined}
    aria-busy={import.meta.env.SSR ? undefined : true}>
    <h1>Gaming Passport</h1>
    <p>Bring your games together under one name. Customize your player profile, verify your accounts
      and share a single link with your squad.</p>
    {import.meta.env.SSR ? <noscript>Enable JavaScript to open the private editor.</noscript>
      : <p role="status">Opening your editor…</p>}
  </header>;
}

export default function GamingPassportPage() {
  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white">
      <SeoHead
        title="Gaming Passport – Build your player profile | TryhardNames"
        description="Build a Gaming Passport with Steam, Roblox, osu! and Bungie. Customize your look, choose which verified accounts to show and share your player profile."
        path="/gaming-passport"
      />
      <React.Suspense fallback={<PassportIntro/>}>
        {import.meta.env.SSR ? <PassportIntro/> : <PassportWorkspace community={communityEnabled && ((passport, onProgress, lastLevel) => <React.Suspense fallback={null}>
          <CommunityPanel key={passport.id} owner passport={passport} onProgress={onProgress} lastLevel={lastLevel}/>
        </React.Suspense>)}/>}
        <PassportGuide/>
      </React.Suspense>
    </div>
  );
}

function PassportGuide() {
  return (
    <>
      <details className="gp-policy gp-guide" open={import.meta.env.SSR}>
        <summary>How Gaming Passport works</summary>
        <p>Try an alias, bio and background in a local draft. Sign in to save your Passport to your account
          and connect Steam, Roblox, osu! or Bungie. Choose the accounts and stats you want visitors to see.</p>
        {communityEnabled ? <><p>Publishing gives you a link. You decide separately whether people can find you in
          {' '}<Link to="/players">Discover Players</Link> or through search engines. You can change either setting later.</p>
        <p>The global <Link to="/leaderboards">leaderboard</Link> counts distinct verified platforms you show on a listed profile.
          Tied players share a place. Choose to share Passport XP separately to compete in the monthly season.</p></>
          : <p>Preview your Passport before publishing. Once you publish, anyone with the link can see your public profile.
            You can update your choices or make your Passport private again.</p>}
      </details>
      <details className="gp-policy">
        <summary>Privacy, integrations & legal</summary>
        <p>Sign in to TryhardNames with Google or email. Your sign-in method is never a public badge or proof of game ownership. Public generators remain usable without an account. Saving a local draft does not publish it. Account publication requires consent and server-side eligibility checks.</p>
        <p>Link Steam, Roblox, osu! or Bungie separately through each platform. You decide which accounts to show on your public profile. Riot and Discord are planned as linked accounts, not sign-in methods.</p>
        <p><strong>Pending Riot approval.</strong> The planned integration uses Riot Sign On after approval. TryhardNames does not claim Riot account linking is live today, does not claim a production Riot key, and does not show live Riot data here.</p>
        <p>No custom competitive rating. No ladder calculator. No third-party stats clone. No in-game recommendations. No alternative ranking system. No hidden player data. No selling Riot data. Cosmetic artwork is original and does not confer a rank or verification.</p>
        <p><strong>Riot Games notice.</strong> Riot Games does not sponsor, approve, or operate TryhardNames Gaming Passport. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>
      </details>
    </>
  );
}
