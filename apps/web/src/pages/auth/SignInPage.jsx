import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '@/core/hooks/useAuth.js';
import { sanitizeReturnTo } from '@/lib/supabase/redirects.js';
import { clearPassportReturn, startWithPassportReturn } from '@/lib/supabase/passportReturn.js';
import SeoHead from '@/seo/SeoHead.jsx';
import AuthUnavailable from './AuthUnavailable.jsx';
import './accountSurfaces.css';

export default function SignInPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return sanitizeReturnTo(params.get('returnTo'));
  }, [location.search]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!auth.isLoading && auth.session) {
      navigate(returnTo, { replace: true });
    }
  }, [auth.isLoading, auth.session, navigate, returnTo]);

  const seo = (
    <SeoHead
      title="Sign In | TryhardNames"
      description="Sign in to manage your private TryhardNames account."
      path="/sign-in"
      noIndex
      skipCanonical
    />
  );

  if (!auth.isConfigured) return <>{seo}<AuthUnavailable /></>;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || password.length < 6) {
      setError('Enter an email and a password of at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    clearPassportReturn();
    const result = await auth.signInWithEmail({ email: email.trim(), password });
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    navigate(returnTo, { replace: true });
  }

  async function handleGoogle() {
    setError('');
    setIsSubmitting(true);
    const result = await startWithPassportReturn(returnTo, auth.signInWithGoogle);
    setIsSubmitting(false);
    if (!result.ok) setError(result.error);
  }

  return (
    <div className="tn-access" data-tone="cyan">
      {seo}
      <section className="tn-access-intro">
        <img src="/art/passport.webp" alt="" width="320" height="200" />
        <h1 className="text-slate-950 dark:text-white">Sign in to TryHardNames</h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600 dark:text-slate-300">
          Open your Gaming Passport and pick up where you left off with your saved names.
        </p>
      </section>

      <section className="tn-access-form border border-slate-200/80 bg-white/80 dark:border-white/10 dark:bg-white/[0.04]">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="signin-email" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Email
            </label>
            <input
              id="signin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-cyan-400/40 placeholder:text-slate-400 focus:ring-2 dark:border-white/10 dark:bg-black/30 dark:text-white dark:placeholder:text-slate-500"
              required
            />
          </div>

          <div>
            <label htmlFor="signin-password" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Password
            </label>
            <input
              id="signin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-cyan-400/40 placeholder:text-slate-400 focus:ring-2 dark:border-white/10 dark:bg-black/30 dark:text-white dark:placeholder:text-slate-500"
              required
              minLength={6}
            />
          </div>

          {error && (
            <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || auth.isLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {auth.googleEnabled && (
          <button
            type="button"
            onClick={handleGoogle}
            disabled={isSubmitting}
            className="mt-3 w-full rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
          >
            Continue with Google
          </button>
        )}

        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
          Need an account?{' '}
          <Link className="font-medium text-cyan-700 hover:text-cyan-600 dark:text-cyan-300 dark:hover:text-cyan-200" to={`/sign-up?returnTo=${encodeURIComponent(returnTo)}`}>
            Sign up
          </Link>
        </p>
      </section>
    </div>
  );
}
