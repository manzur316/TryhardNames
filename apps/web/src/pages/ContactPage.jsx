import './infoPages.css';
import React from 'react';
import { Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import SeoHead from '@/seo/SeoHead.jsx';

const support = 'support@tryhardnames.com';

export default function ContactPage() {
  return <>
    <SeoHead
      title="Contact TryhardNames | Support & Feedback"
      description="Contact TryhardNames about name generators, Gaming Passport, public profile reports or privacy requests."
      path="/contact"
    />
    <div className="tn-info flex-grow px-5 py-12">
      <div className="mx-auto max-w-2xl">
        <header className="text-center">
          <h1 className="font-bold">Contact TryhardNames</h1>
          <p>Questions about a name, a public profile or your account? Email our team.</p>
          <a href={'mailto:' + support} className="inline-flex items-center gap-2 py-5 font-bold underline underline-offset-4">
            <Mail size={18} aria-hidden="true"/>{support}
          </a>
        </header>
        <section className="tn-legal mt-6 space-y-6 leading-7">
          <div>
            <h2 className="mb-2 text-lg font-bold">Generator feedback</h2>
            <p>Include the page link, the game and the style you selected. For copying or display issues, include your browser and device.</p>
          </div>
          <div>
            <h2 className="mb-2 text-lg font-bold">Gaming Passport and public profiles</h2>
            <p>For account linking issues, name the platform and describe the step that failed. To report a public profile, include its public link and the content you want us to review.</p>
          </div>
          <div>
            <h2 className="mb-2 text-lg font-bold">Privacy requests</h2>
            <p>Tell us which information you want to access, correct or remove. Never send passwords, sign-in codes, authorization links or API keys.</p>
            <Link className="inline-block mt-3 underline underline-offset-4" to="/privacy-policy">Privacy policy</Link>
          </div>
        </section>
      </div>
    </div>
  </>;
}
