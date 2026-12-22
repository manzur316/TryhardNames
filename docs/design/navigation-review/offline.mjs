import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import tailwind from 'tailwindcss';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const dir = fileURLToPath(new URL('./', import.meta.url));
const root = fileURLToPath(new URL('../../../apps/web/', import.meta.url));
const {outputFiles} = buildSync({
  alias:{'@':root+'src'},
  stdin:{resolveDir:root,loader:'jsx',contents:`
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import {MemoryRouter} from 'react-router-dom';
    import {ThemeContext} from './src/core/context/ThemeContext.jsx';
    import {AuthContext} from './src/core/context/AuthContext.jsx';
    import {Navigation} from './src/core/components/Navigation.jsx';
    import {Footer} from './src/core/components/Footer.jsx';
    const app = createRoot(document.getElementById('app'));
    window.draw = (dark, configured, signedIn) => {
      document.documentElement.classList.toggle('dark',dark);
      app.render(<MemoryRouter><ThemeContext.Provider value={{isDarkMode:dark,toggleDarkMode:()=>window.draw(!dark,configured,signedIn)}}>
        <AuthContext.Provider value={{isConfigured:configured,session:signedIn}}>
          <Navigation/><main style={{height:440}}/><Footer/>
        </AuthContext.Provider>
      </ThemeContext.Provider></MemoryRouter>);
    };
    window.draw(true,true,false);
  `},bundle:true,write:false,outdir:'unused',define:{'process.env.NODE_ENV':'"production"','import.meta':'{"env":{}}'},
});
process.chdir(root);
const {css} = await postcss([tailwind(root+'tailwind.config.js')])
  .process(readFileSync(root+'src/index.css','utf8'),{from:undefined});
const browser = await chromium.launch({ channel:'chrome',headless:true });
try {
  const page = await browser.newPage({offline:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  await page.route('**/*',r=>r.abort());
  await page.setContent('<!doctype html><div id="app"></div>');
  await page.addStyleTag({content:css});
  for (const file of outputFiles) {
    if(file.path.endsWith('.js')) await page.addScriptTag({content:file.text});
    else await page.addStyleTag({content:file.text});
  }
  const toggle = page.getByLabel('Community and more');
  const menu = page.locator('#tn-explore');
  const header = page.locator('header');
  await toggle.waitFor();
  for (const width of [1440,1100,1024,800,768,390,381,320]) {
    await page.setViewportSize({width,height:width===320?480:820});
    if(width===1440||width===390) await header.screenshot({path:dir+'bar-'+width+'.png'});
    await toggle.click();
    await menu.getByText('Sign in').waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.equal(await menu.evaluate(e=>e.scrollWidth<=e.clientWidth),true);
    assert.ok(await header.evaluate(h=>h.querySelector('.tn-brand').getBoundingClientRect().right <=
      h.querySelector(window.innerWidth>=800?'.tn-tabs':'.tn-actions').getBoundingClientRect().left));
    if(width===1440||width===390) await page.screenshot({path:dir+'menu-'+width+'.png'});
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Sign in');
    await page.keyboard.press('Escape');
    await menu.waitFor({state:'hidden'});
    assert.ok(await toggle.evaluate(e=>e===document.activeElement));
  }
  await page.evaluate(()=>window.draw(false,true,true));
  await toggle.click();
  await menu.getByText('Account').waitFor();
  await menu.getByText('Game hubs').click();
  await menu.getByText('League of Legends').click();
  await menu.waitFor({state:'hidden'});
  await page.getByLabel('Toggle dark mode').click();
  await page.locator('[aria-pressed=true]').waitFor();
  await page.evaluate(()=>window.draw(false,false,false));
  await toggle.click();
  assert.equal(await menu.locator('.tn-heading a').count(),0);
  await header.getByText('Symbols').click();
  await header.locator('[aria-current=page][href="/nickname-symbols"]').waitFor();
  await header.getByLabel('Saved picks').click();
  await header.locator('[aria-current=page][href="/favorites"]').waitFor();
  await page.setViewportSize({width:1440,height:820});
  await page.locator('footer').screenshot({path:dir+'footer.png'});
  console.log('Offline header and footer checks passed');
} finally {await browser.close();}
