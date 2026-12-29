import './infoPages.css';
import React from 'react';
import SeoHead from '@/seo/SeoHead.jsx';

const PrivacyPolicyPage = () => {
  const lastUpdated = 'December 22, 2026';

  return (
    <>
    <SeoHead
      title="Privacy Policy – TryhardNames"
      description="How TryhardNames collects, uses, and protects data for public tools, Parent Auth, and private Gaming Passport drafts."
      path="/privacy-policy"
    />
    <div className="tn-info bg-gradient-dark text-dark-300 font-sans py-10 px-4 flex-grow flex flex-col">
      <div className="container mx-auto max-w-4xl tn-info-panel tn-legal">
        <h1 className="text-4xl md:text-5xl font-black text-dark-50 mb-4">Privacy Policy</h1>
        <p className="text-dark-400 mb-12">Last updated: {lastUpdated}</p>

        <div className="space-y-10 max-w-none">
          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">1. Introduction</h2>
            <p className="text-dark-300 leading-relaxed">
              Welcome to TryhardNames. We respect your privacy and are committed to protecting your personal data.
              This Privacy Policy explains how we handle information when you visit our website, use our free tools,
              sign in with Parent Auth, or manage a private Gaming Passport draft.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">2. Information We Collect</h2>
            <p className="text-dark-300 leading-relaxed mb-4">
              We collect limited information needed to operate and improve the Service:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-dark-300">
              <li><strong>Information you provide:</strong> For example, if you contact us (such as name, email address, and message content).</li>
              <li><strong>TryhardNames account and Parent Auth information:</strong> For example, account email, user ID, session state, and provider identifiers needed to sign you into TryhardNames.</li>
              <li><strong>Gaming Passport private draft fields:</strong> For example, alias, avatar URL, short bio, and visual presentation choices that you save in your private draft.</li>
              <li><strong>Usage data:</strong> Such as pages viewed, approximate region from IP, browser type, device type, and timestamps. This helps us understand performance and fix issues.</li>
              <li><strong>Cookies and similar technologies:</strong> Small files or storage used to remember preferences, measure traffic, and support security.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">3. Gaming Passport, Parent Auth, and Future Providers</h2>
            <p className="text-dark-300 leading-relaxed mb-4">
              Parent Auth is the account system used to sign into TryhardNames. Google Auth signs users into
              TryhardNames only. Google is Parent Auth only and is not shown as a gaming proof, badge, or public
              provider account.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-dark-300">
              <li>Account email and user ID may be used to own a private Gaming Passport draft.</li>
              <li>Gaming Passport starts as a private draft. Draft fields may include alias, avatar URL, short bio, and visual presentation choices.</li>
              <li>A draft is not public by default. Publishing requires explicit user action.</li>
              <li>Riot and Discord are future linked provider accounts and are not live yet.</li>
              <li>Riot data is not currently collected in production.</li>
              <li>If Riot or Discord providers are implemented later, they will require explicit authorization.</li>
              <li>Provider tokens will stay server-side when implemented.</li>
              <li>Public pages will show only approved/allowlisted fields.</li>
              <li>We do not sell Riot data, use hidden player data, or put Riot data behind a paywall.</li>
              <li>Unlink/revoke for future providers is planned before their launch.</li>
            </ul>
            <h3 className="text-xl font-bold text-dark-50 mt-6 mb-3">Discovery and sharing</h3>
            <p className="text-dark-300 leading-relaxed mb-4">
              Publishing creates a link anyone can open. In Public profile, you can separately choose
              to appear in Players and the verified platforms leaderboard, and to allow search engines
              to index your profile. Directory pages can appear in search results with your alias.
              Indexing adds eligible links to our sitemap and enables personalized link previews.
              External services may keep earlier copies. Public XP and social participation have their own controls.
              Making your Passport private disables the public link and resets both discovery choices.
            </p>
            <h3 className="text-xl font-bold text-dark-50 mt-6 mb-3">Roblox account linking</h3>
            <p className="text-dark-300 leading-relaxed mb-4">
              When Roblox linking is available, you can authorize Roblox with the
              openid and profile permissions. We receive your Roblox user ID, username, display name, avatar URL,
              and account creation date when supplied. We use these fields only to verify account ownership and
              display your linked identity in your private Passport. We do not request your Roblox password,
              Robux balance, purchase history, or a cross-game competitive ranking.
            </p>
            <p className="text-dark-300 leading-relaxed mb-4">
              Authorization tokens are handled only on our server, are not saved in the Passport database, and
              the Roblox refresh token is revoked after verification. You then confirm the link in TryhardNames.
              The ownership badge records verification at that time; it does not represent ongoing authorization.
              An encrypted, HTTP-only security cookie and a temporary server record bind this process to your
              signed-in account. Attempts expire after 10 minutes; temporary profile data is cleared on completion,
              cancellation, unlinking, or subsequent expired-attempt cleanup.
            </p>
            <p className="text-dark-300 leading-relaxed">
              Linked Roblox profile fields are private by default and are not sold or used for advertising. Unlinking
              removes the displayed profile and clears its stored profile snapshot. Revoked identifiers and
              verification records remain to prevent reassignment and abuse. For deletion requests, use the
              contact details below. Roblox linking does not publish your Passport or authorize future access.
            </p>
            <h3 className="text-xl font-bold text-dark-50 mt-6 mb-3">osu! and Steam account linking</h3>
            <p className="text-dark-300 leading-relaxed mb-4">
              osu! authorization uses identify and public permissions to verify your account and read your
              username, game mode, performance points, ranks, accuracy and medal count when available.
              Tokens are processed server-side and revoked after verification, not stored for ongoing access.
            </p>
            <p className="text-dark-300 leading-relaxed mb-4">
              Steam sign-in uses OpenID to verify your Steam ID. We read your display name, avatar and account
              creation date when available, plus the game count and up to six most-played games with reported
              total and recent playtime, achievement counts and up to three unlocked achievement names and icons per game.
              Steam privacy settings can make these details unavailable. We do not
              receive your Steam password or infer a competitive rank from library size or playtime.
            </p>
            <p className="text-dark-300 leading-relaxed">
              You confirm each connection before it is saved. These are dated snapshots, not continuous
              monitoring. Steam and osu! data refresh automatically once per UTC calendar day when available.
              Steam stays private by default. You may publish your Steam display name and verification, and
              separately opt in to share game count, up to six games, playtime and available achievements.
              Your Steam ID, account creation date and avatar are not included in that public projection.
              Publishing does not automatically publish newly linked accounts. Unlinking clears the saved
              profile snapshot and revokes its ownership proof; identifiers and revocation records are retained
              to prevent reassignment and abuse. Temporary linking attempts expire after at most ten minutes.
            </p>
            <h3 className="text-xl font-bold text-dark-50 mt-6 mb-3">Bungie account linking</h3>
            <p className="text-dark-300 leading-relaxed mb-4">
              With your authorization, we verify your Bungie account ID and read your display name,
              Bungie Name, avatar and up to six linked Destiny account identities and platforms.
              You confirm before this snapshot is saved privately. No Destiny gameplay statistics,
              inventory changes or automatic Bungie refresh are included in this release.
            </p>
            <p className="text-dark-300 leading-relaxed">
              Bungie access and refresh tokens are used only in server memory for this verification
              and are not saved. Discarding them does not revoke the application's permission on Bungie;
              you can revoke it in Bungie's application settings. Unlinking clears the saved snapshot
              and revokes its ownership proof, while identifiers and revocation records remain for
              abuse prevention. Linking Bungie does not publish it on your public Passport. You can
              separately select its display name, Bungie Name and verification dates for publication.
              Bungie account IDs, avatars and Destiny account details are not included in that public view.
              Unlinking immediately removes the public identity; linking it again requires a new publication selection.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">4. How We Use Information</h2>
            <ul className="list-disc pl-6 space-y-2 text-dark-300">
              <li>To provide, maintain, and secure the Service</li>
              <li>To authenticate TryhardNames accounts and protect private Gaming Passport drafts</li>
              <li>To respond to support requests and communications</li>
              <li>To understand aggregate usage and improve performance and content quality</li>
              <li>To detect, prevent, and address technical or abusive activity</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">5. Cookies and Similar Technologies</h2>
            <p className="text-dark-300 leading-relaxed mb-4">
              We and our partners may use cookies, local storage, pixels, and similar technologies for purposes such as:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-dark-300">
              <li>Remembering preferences (for example theme settings stored locally in your browser)</li>
              <li>Measuring traffic and product analytics</li>
              <li>Delivering and measuring advertising where enabled (see below)</li>
            </ul>
            <p className="text-dark-300 leading-relaxed mt-4">
              You can control cookies through your browser settings. Blocking some cookies may affect certain features.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">6. Advertising and Google AdSense</h2>
            <p className="text-dark-300 leading-relaxed mb-4">
              On selected pages, we may use third-party advertising services such as <strong>Google AdSense</strong> to show ads.
              Google and its partners may use cookies and similar technologies to serve ads based on your visits to this and other sites.
            </p>
            <p className="text-dark-300 leading-relaxed mb-4">
              Where applicable, ads may be personalized (including based on prior visits to TryhardNames or other sites), subject to your settings and applicable law.
            </p>
            <p className="text-dark-300 leading-relaxed mb-4">
              For how Google uses data when you use our partners&apos; sites or apps, see{' '}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                className="text-accent-cyan hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google&apos;s Privacy &amp; Terms
              </a>
              . You can manage personalized advertising preferences via{' '}
              <a
                href="https://www.google.com/settings/ads"
                className="text-accent-cyan hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Ads Settings
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">7. Analytics</h2>
            <p className="text-dark-300 leading-relaxed mb-4">
              Published Passports show a total view count. Owners also see today and the last seven days.
              For each profile, a random browser token limits repeat views to one per UTC day. We replace
              these local storage tokens on the next day of use and clear earlier server tokens on the next
              counted visit after midnight UTC. We keep daily totals, not a visitor list. Signed-in owners,
              previews and browsers with Do Not Track or Global Privacy Control enabled do not add views.
            </p>
            <p className="text-dark-300 leading-relaxed mb-4">
              Our Gaming Passport counters record daily totals by action, including views of the homepage
              banner, opens from the banner or navigation, visits to public profiles and use of a suggested
              alias. The counters contain no names, search terms or account IDs. A shared link can set
              a timestamp in this tab to count a signed-in editor opening within 30 minutes.
              These optional counters respect Do Not Track and Global Privacy Control in supported browsers.
            </p>
            <p className="text-dark-300 leading-relaxed">
              We use analytics tools (such as Google Analytics) to understand aggregated usage. These tools may collect device and usage information as described by their providers.
              We disable Google signals and advertising personalization in Google Analytics. Our Google tag defaults
              to denying advertising storage and use of data for advertising. In the European Economic Area, the
              United Kingdom and Switzerland, it also defaults to denying analytics storage. When storage is denied,
              Google may still receive measurement requests without analytics cookies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">8. Sharing of Information</h2>
            <p className="text-dark-300 leading-relaxed mb-4">
              We do not sell your personal information. We may share information with:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-dark-300">
              <li>Service providers who help us host, analyze, or secure the website</li>
              <li>Advertising and analytics partners where those services are enabled</li>
              <li>Authorities when required by law or to protect rights and safety</li>
            </ul>
            <p className="text-dark-300 leading-relaxed mt-4">
              Riot data is not currently collected in production. If a Riot provider is implemented later, Riot data
              will not be sold and will not be placed behind a paywall.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">9. Data Retention</h2>
            <p className="text-dark-300 leading-relaxed">
              We retain information only as long as needed for the purposes described in this policy, unless a longer period is required or permitted by law.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">10. Security</h2>
            <p className="text-dark-300 leading-relaxed">
              We use commercially reasonable safeguards to protect information. No online transmission or storage is completely secure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">11. Children&apos;s Privacy</h2>
            <p className="text-dark-300 leading-relaxed">
              TryhardNames is not directed to children under 13, and we do not knowingly collect personal information from children.
              If you believe we have collected information from a child, please contact us and we will take appropriate steps.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">12. International Visitors</h2>
            <p className="text-dark-300 leading-relaxed">
              If you access the Service from outside your home country, your information may be processed in countries where our providers operate.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">13. Changes to This Policy</h2>
            <p className="text-dark-300 leading-relaxed">
              We may update this Privacy Policy from time to time. Continued use of the Service after changes means you accept the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-dark-50 mb-4">14. Contact Us</h2>
            <p className="text-dark-300 leading-relaxed">
              If you have questions about this Privacy Policy, please contact us:
            </p>
            <ul className="list-disc pl-6 mt-4 space-y-2 text-dark-300">
              <li>By visiting: <a href="/contact" className="text-accent-cyan hover:underline">Contact Us</a></li>
              <li>By email: support@tryhardnames.com</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
    </>
  );
};

export default PrivacyPolicyPage;
