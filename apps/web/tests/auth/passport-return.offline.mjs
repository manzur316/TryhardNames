// Actual AuthProvider, router, forms, callback and social panel. Only the
// Supabase SDK is substituted. No local server or external accounts.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../', import.meta.url));
const origin = 'https://offline.invalid';
const { outputFiles } = await build({
  stdin: { resolveDir:root, loader:'jsx', contents:`
    import { createRoot } from 'react-dom/client';
    import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom';
    import { AuthProvider } from './src/core/context/AuthContext.jsx';
    import SocialPanel from './src/community/SocialPanel.jsx';
    import SignIn from './src/pages/auth/SignInPage.jsx';
    import SignUp from './src/pages/auth/SignUpPage.jsx';
    import Callback from './src/pages/auth/AuthCallbackPage.jsx';
    function Profile() { return <SocialPanel slug={useParams().slug} />; }
    window.calls = [];
    createRoot(document.querySelector('main')).render(
      <AuthProvider><BrowserRouter><Routes>
        <Route path="/id/:slug" element={<Profile/>}/>
        <Route path="/sign-in" element={<SignIn/>}/>
        <Route path="/sign-up" element={<SignUp/>}/>
        <Route path="/auth/callback" element={<Callback/>}/>
        <Route path="*" element={<p>Destination</p>}/>
      </Routes></BrowserRouter></AuthProvider>
    );
  ` },
  plugins:[{name:'mock-sdk', setup(builder) {
    builder.onResolve({ filter:/^@supabase\/supabase-js$/ }, () => ({ path:'sdk', namespace:'offline' }));
    builder.onLoad({filter:/.*/,namespace:'offline'}, () => ({ contents:`
      export function createClient() {
        let session = null, onChange;
        function login() {
          session = {user:{id:'offline'}};
          onChange?.('SIGNED_IN',session);
          return {data:{session}};
        }
        return {
          auth:{
            getSession: () => ({data:{session}}),
            onAuthStateChange(fn) { onChange = fn; return {data:{}}; },
            signInWithPassword: login,
            signUp({options}) { window.calls.push(options.emailRedirectTo); return {data:{}}; },
            signInWithOAuth({options}) { window.calls.push(options.redirectTo); return {data:{}}; },
            exchangeCodeForSession(code) {
              if (code !== 'offline') throw Error('Unknown callback');
              window.calls.push('exchange');
              return login();
            }
          },
          rpc(name,args) {
            window.calls.push([name,args.p_action,args.p_slug]);
            return {data:{joined:true,eligible:true,available:true,mine:[],theirs:[],followers:0}};
          }
        };
      }
    ` }));
  }}],
  alias:{ '@':join(root,'src') }, jsx:'automatic', format:'esm', bundle:true, write:false,
  loader:{'.css':'empty'}, define:{
    'process.env.NODE_ENV':'"production"',
    'import.meta.env':JSON.stringify({ VITE_AUTH_GOOGLE_ENABLED:'true',
      VITE_SUPABASE_URL:origin, VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_offline' }),
  },
});

const browser = await chromium.launch({ channel:'chrome', headless:true });
try {
  const page = await browser.newPage({ offline:true, serviceWorkers:'block' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin || request.method() !== 'GET') {
      errors.push('Unexpected request');
      return route.abort();
    }
    if (request.isNavigationRequest()) return route.fulfill({contentType:'text/html',body:'<main></main><script type="module" src="/app.js"></script>'});
    if (url.pathname === '/app.js') return route.fulfill({contentType:'text/javascript',body:outputFiles[0].text});
    return route.abort();
  });
  const calls = () => page.evaluate(() => window.calls);
  const saved = () => page.evaluate(() => Object.values(sessionStorage).map(raw => JSON.parse(raw)));
  const social = page.getByRole('link',{name:/Sign in to explore/});
  const profile = '/id/pilot-one';
  const callback = origin + '/auth/callback';
  const google = page.getByRole('button',{name:'Continue with Google'});
  const inspect = ['community_social','inspect','pilot-one'];
  for (const mode of ['password','google','signup-google','confirmation','error']) {
    await page.goto(origin + profile + '?ref=passport#section');
    assert.equal(await social.getAttribute('href'),'/sign-in?returnTo=%2Fid%2Fpilot-one');
    await social.click();
    if (mode === 'confirmation' || mode === 'signup-google') await page.getByRole('link',{name:'Sign up'}).click();
    if (mode === 'confirmation' || mode === 'password') {
      await page.getByLabel('Email').fill('offline@example.invalid');
      await page.getByLabel('Password').fill('offline-only');
      await page.locator('form button').click();
      if (mode === 'confirmation') await page.getByRole('status').waitFor();
    } else await google.click();
    if (mode !== 'password') {
      assert.deepEqual(await calls(),[callback]);
      const pending = await saved();
      assert.equal(pending.length,1);
      assert.deepEqual(Object.keys(pending[0]).sort(),['path','time']);
      assert.equal(pending[0].path,profile);
      if (mode === 'error') {
        await page.goto(callback + '?error=cancelled');
        await page.getByRole('alert').waitFor();
        assert.deepEqual(await saved(),[]);
        assert.equal(page.url(),callback);
        continue;
      }
      await page.goto(callback + '?code=offline&returnTo=/id/ignored');
    }
    await page.getByRole('button',{name:'Follow',exact:true}).waitFor();
    assert.equal(page.url(),origin + profile);
    assert.deepEqual(await calls(),mode === 'password' ? [inspect] : ['exchange',inspect]);
    assert.deepEqual(await saved(),[]);
  }
  for (const path of ['/gaming-passport','/leaderboards?board=following','/account']) {
    await page.goto(origin + '/sign-in?returnTo=' + encodeURIComponent(path));
    await google.click();
    await page.goto(callback + '?code=offline');
    await page.waitForURL(origin + path);
    assert.deepEqual(await saved(),[]);
  }
  await page.goto(callback + '?code=offline&returnTo=/id/ignored');
  await page.waitForURL(origin + '/account');
  assert.deepEqual(errors,[]);
  console.log('PASS · social login, Google, signup, email confirmation, cancellation, account and Passport routes');
} finally { await browser.close(); }
