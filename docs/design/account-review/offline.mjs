import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import tailwind from 'tailwindcss';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const dir = fileURLToPath(new URL('./', import.meta.url));
const root = fileURLToPath(new URL('../../../apps/web/', import.meta.url));
const {outputFiles} = await build({
  plugins:[{name:'memory-only',setup(b) {
    b.onResolve({filter:/supabase\/client\.js|passportRepository\.js/},args=>({namespace:'offline',path:args.path}));
    b.onLoad({filter:/.*/,namespace:'offline'},()=>({contents:`
      export async function getSupabaseRuntime(){ return {client:null}; }
      export async function getOrCreatePrivateDraft(){
        if(window.fail)throw new Error('Offline');
        return {alias:'',status:'draft_private'};
      }
    `}));
  }}],
  alias:{'@':root+'src'},
  stdin:{resolveDir:root,loader:'jsx',contents:`
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import {MemoryRouter} from 'react-router-dom';
    import {Navigation} from './src/core/components/Navigation.jsx';
    import {ThemeContext} from './src/core/context/ThemeContext.jsx';
    import {AuthContext} from './src/core/context/AuthContext.jsx';
    import {FavoritesContext} from './src/contexts/FavoritesContext.jsx';
    import SignIn from './src/pages/auth/SignInPage.jsx';
    import SignUp from './src/pages/auth/SignUpPage.jsx';
    import Account from './src/pages/AccountPage.jsx';
    const app = createRoot(document.getElementById('app'));
    window.draw = (path,dark,fail) => {
      document.documentElement.classList.toggle('dark',dark);
      window.fail=fail;
      const Page = {'sign-in':SignIn,'sign-up':SignUp,account:Account}[path];
      const auth = {
        isLoading:false,isConfigured:true,googleEnabled:true,
        session:path==='account',user:path==='account'?{id:'offline'}:null,
        signInWithGoogle:async()=>({ok:false,error:'Unable to connect. Please try again.'}),
        signOut:async()=>({ok:false})
      };
      app.render(<MemoryRouter key={path+dark+fail+innerWidth} initialEntries={['/'+path]}>
        <ThemeContext.Provider value={{isDarkMode:dark}}>
          <AuthContext.Provider value={auth}>
            <FavoritesContext.Provider value={{favorites:[]}}>
        <div className="tn-site min-h-screen"><Navigation/><main><Page/></main></div>
            </FavoritesContext.Provider>
          </AuthContext.Provider>
        </ThemeContext.Provider>
      </MemoryRouter>);
    };
  `},bundle:true,write:false,outdir:'unused',define:{'process.env.NODE_ENV':'"production"','import.meta':'{"env":{}}'},
});
process.chdir(root);
const {css} = await postcss([tailwind(root+'tailwind.config.js')])
  .process(readFileSync(root+'src/index.css','utf8'),{from:undefined});
const theme = readFileSync(root+'src/aurora.css','utf8').replace(/url\('([^']+)'\)/g,(_,path)=>{
  if(path.startsWith('@')) return 'url(data:font/woff2;base64,'+readFileSync('../../node_modules/'+path).toString('base64')+')';
  if(path.startsWith('/art/')) return 'url(data:image/svg+xml;base64,'+readFileSync('public'+path).toString('base64')+')';
  return 'none';
});
const browser = await chromium.launch({ channel:'chrome',headless:true });
try {
  const page = await browser.newPage({offline:true,reducedMotion:'reduce'});
  page.on('pageerror',e=>console.error(e.message));
  page.setDefaultTimeout(4000);
  await page.route('**/*',r=> {
    const path = new URL(r.request().url()).pathname;
    return ['/art/passport.webp','/art/identity.webp'].includes(path)
      ? r.fulfill({contentType:'image/webp',body:readFileSync('public'+path)}) : r.abort();
  });
  await page.setContent('<!doctype html><html class="dark"><base href="https://offline.invalid/"><body><div id="app"></div></body></html>');
  await page.evaluate(()=>{
    const memory = new Map();
    Object.defineProperty(window,'localStorage',{value:{
      getItem:k=>memory.get(k) ?? null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)
    }});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.copied=t}}});
  });
  await page.addStyleTag({content:css+theme});
  for (const file of outputFiles) {
    if(file.path.endsWith('.js')) await page.addScriptTag({content:file.text});
    else await page.addStyleTag({content:file.text});
  }
  for(const path of ['sign-in','sign-up','account']) {
    for(const width of [1440,920,768,390,320]) {
      await page.setViewportSize({width,height:width>800?840:900});
      const dark = width!==768;
      await page.evaluate(([path,dark])=>window.draw(path,dark,false),[path,dark]);
      await page.waitForFunction(()=>document.querySelector('main h1') && !document.querySelector('details[open]'));
      await page.locator('main h1').waitFor();
      if(path==='account') {
        await page.locator('.gp-account-state').waitFor();
        await page.locator('.gp-account-favorites summary').click();
        await page.getByText('No saved names yet.').waitFor();
      } else {
        await page.locator('input[type=password]').waitFor();
        assert.equal(await page.locator('input[type=password]').getAttribute('autocomplete'),
          path==='sign-in'?'current-password':'new-password');
      }
      await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.ok(await page.locator('meta[name=robots]').getAttribute('content').then(t=>t.includes('noindex')));
      await page.evaluate(()=>window.scrollTo(0,0));
      if([1440,390].includes(width) || width===768 && path==='sign-up') await page.screenshot({path:dir+path+'-'+width+'.png',fullPage:true});
      if(width===320) {
        await page.getByText(path==='account'?'Sign out':'Continue with Google',{exact:true}).click();
        await page.locator('main [role=alert]').waitFor();
        await page.evaluate(()=>window.scrollTo(0,0));
      }
    }
  }
  await page.evaluate(()=>window.draw('account',true,true));
  await page.getByLabel('Retry loading Passport').waitFor();
  console.log('Offline account checks passed');
} finally {await browser.close();}
