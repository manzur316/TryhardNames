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
    import {Navigation} from './src/core/components/Navigation.jsx';
    import {ThemeContext} from './src/core/context/ThemeContext.jsx';
    import * as gamer from './src/features/gamerNames/index.js';
    import * as roblox from './src/features/robloxNames/index.js';
    const app = createRoot(document.getElementById('app'));
    const pages = {...gamer,...roblox};
    function Bar() {
      const [dark,setDark] = React.useState(true);
      window.theme = value => {
        document.documentElement.classList.toggle('dark',value);
        setDark(value);
      };
      return <ThemeContext.Provider value={{isDarkMode:dark}}><Navigation/></ThemeContext.Provider>;
    }
    window.draw = (name, path) => {
      const Page=pages[name];
      app.render(<MemoryRouter key={path} initialEntries={[path]}>
        <div className="tn-site"><Bar/><main><Page/></main></div>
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
  await page.route('**/*',r=>r.abort());
  await page.setContent('<!doctype html><html class="dark"><body><div id="app"></div></body></html>');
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
  const lanes = {Gamer:['','Cool','Funny','Edgy','Pro'],Roblox:['','Aesthetic','Cool','Funny','Tryhard']};
  for(const [type,styles] of Object.entries(lanes)) for(const style of styles) {
    const path = '/'+type.toLowerCase()+'-names'+(style?'/'+style.toLowerCase():'');
    const name = type+'Names'+style+'Page';
    await page.evaluate(([name,path])=>window.draw(name,path),[name,path]);
    await page.locator('.tn-lane-intro a[aria-current=page][href="'+path+'"]').waitFor();
    const output = page.locator('.tn-lane-output strong');
    await output.waitFor();
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('#names .th-feature-name-card').count(),11);
    assert.equal(await page.locator('.tn-lane-guide details').count(),3);
    assert.ok((await page.locator('link[rel=canonical]').getAttribute('href')).endsWith(path));
    assert.ok(await page.locator('script[type="application/ld+json"]').evaluateAll(els=>els.some(e=>e.textContent.includes('FAQPage'))));
    for(const width of [1440,1230,1024,768,390,320]) {
      await page.setViewportSize({width,height:width>1000?980:860});
      await page.evaluate(dark=>window.theme(dark),width!==768);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      const overflow = await page.locator('.tn-lane-output strong, .tn-lane-results .th-feature-name-title, .tn-lane-results .th-feature-name-card').evaluateAll(
        els=>els.filter(el=>el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1).map(el=>[el.textContent,el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight]));
      assert.deepEqual(overflow,[],name+' at '+width+': '+overflow.join(', '));
      if((name==='GamerNamesPage' && width===1440) || (name==='RobloxNamesFunnyPage' && [390,768].includes(width)) || (name==='RobloxNamesTryhardPage'&&width===1440)) {
        await page.screenshot({path:dir+name+'-'+width+'.png'});
      }
    }
    if(name==='GamerNamesPage') {
      const names = [await output.innerText(),...await page.locator('#names .th-feature-name-title').allInnerTexts()];
      await page.locator('.tn-lane-controls button').last().click();
      assert.deepEqual(await page.evaluate(()=>window.copied.split('\n')),names);
      await page.locator('.tn-lane-hero button[aria-pressed]').click();
      await page.locator('.tn-lane-hero button[aria-pressed=true]').waitFor();
      await page.locator('.tn-lane-controls button').first().click();
      await page.locator('.tn-lane-controls button:enabled').first().waitFor();
      await page.getByText('Generate again',{exact:true}).waitFor();
      await page.locator('.tn-lane-guide summary').first().click();
      await page.locator('.tn-lane-guide details[open] p').waitFor();
      await page.evaluate(()=>window.scrollTo(0,0));
    }
  }
  console.log('Offline checks passed for ten pages and six widths');
} finally {await browser.close();}
