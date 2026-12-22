// Offline component checks. No accounts, server, external requests or clipboard writes.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import { join } from 'node:path';

const {chromium}=await import(process.argv[2]||'playwright-core');
const root=fileURLToPath(new URL('../',import.meta.url));
const out=join(root,'../../docs/design/tools-review');
await mkdir(out,{recursive:true});
process.chdir(root);
const base=(await postcss([tailwindcss('./tailwind.config.js')]).process(await readFile('src/index.css','utf8'),{from:'src/index.css'})).css;
const bundle=await build({
  stdin:{loader:'jsx',resolveDir:root,contents:`
    import React from 'react';
    import './src/aurora.css';
    import {createRoot} from 'react-dom/client';
    import {MemoryRouter} from 'react-router-dom';
    import {ThemeContext} from './src/core/context/ThemeContext.jsx';
    import {DataContext} from './src/core/context/DataContext.jsx';
    import {FavoritesContext} from './src/contexts/FavoritesContext.jsx';
    import Symbols from './src/features/nicknameSymbols/pages/NicknameGeneratorPage.jsx';
    import Stylish from './src/features/stylishText/pages/StylishTextGeneratorPage.jsx';
    const root=createRoot(document.querySelector('main'));
    const repo={getAll:async()=>[],save:async()=>true};
    const data={repositories:{nicknames:repo,names:repo}};
    const favorites={isFavorite:v=>v===window.saved,addFavorite:v=>{window.saved=v},removeFavorite:()=>{window.saved=null}};
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}});
    window.show=(tool,dark)=>{
      document.documentElement.classList.toggle('dark',dark);
      root.render(<MemoryRouter><ThemeContext.Provider value={{isDarkMode:dark}}>
      <DataContext.Provider value={data}><FavoritesContext.Provider value={favorites}>
        {tool==='symbols'?<Symbols/>:<Stylish/>}
      </FavoritesContext.Provider></DataContext.Provider></ThemeContext.Provider></MemoryRouter>);
    };
  `},
  alias:{'@':join(root,'src')},define:{'process.env.NODE_ENV':'"production"','import.meta':'{}'},
  loader:{'.woff2':'dataurl','.svg':'dataurl'},bundle:true,write:false,outdir:out,
  plugins:[{name:'offline-art',setup(api){
    api.onResolve({filter:/^\/art\//},args=>({path:join(root,'public',args.path)}));
  }}],
});
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>{errors.push(error.message);console.error(error.message);});
  page.setDefaultTimeout(3500);
  await page.setContent('<div class="tn-site" style="--tn-top:0px"><main></main></div>');
  await page.evaluate(()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}}));
  await page.addStyleTag({content:base});
  for(const file of bundle.outputFiles){
    if(file.path.endsWith('.css')) await page.addStyleTag({content:file.text});
    else await page.addScriptTag({content:file.text});
  }
  for(const tool of ['symbols','stylish']){
    const symbols=tool==='symbols';
    const input=page.locator(symbols?'#preview-tag':'#text-input');
    const preview=page.locator('.tn-preview output');
    for(const [w,h,dark] of [[390,844,true],[768,1024,false],[1440,900,true]]){
      await page.setViewportSize({width:w,height:h});
      await page.evaluate(([t,d])=>window.show(t,d),[tool,dark]);
      await input.waitFor();
      await page.waitForFunction(d=>document.querySelector('.tn-tools')&&document.documentElement.classList.contains('dark')===d,dark);
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.evaluate(()=>document.fonts.ready);
      await page.screenshot({path:join(out,tool+'-'+w+'.png')});
      if(w===1440) await page.locator('.tn-tools section[aria-labelledby]').first().screenshot({path:join(out,tool+'-picks.png')});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),tool+w);
    }
    await input.fill('Nova');
    const original=await preview.innerText();
    await page.locator('.tn-next').press('Enter');
    const next=await preview.innerText();
    assert.notEqual(original,next);
    await page.locator('.tn-tool-copy').click();
    assert.equal(await page.evaluate(()=>window.copied),next);
    await page.locator('.tn-tool-save').click();
    assert.equal(await page.evaluate(()=>window.saved),next);
    await page.locator('.tn-tool-save').click();
    assert.equal(await page.evaluate(()=>window.saved),null);
    await page.locator('link[rel=canonical]').waitFor({state:'attached'});
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),
      'https://www.tryhardnames.com/'+(symbols?'nickname-symbols':'stylish-text-generator'));
    await page.waitForFunction(()=>document.querySelector('.tn-tool-copy').textContent==='Copy');
    const card=page.locator('.tn-result-card').first();
    const result=await card.locator('.tn-result-value').textContent();
    await card.click();
    assert.equal(await page.evaluate(()=>window.copied),result);
    await page.setViewportSize({width:390,height:844});
    await input.fill('W'.repeat(symbols?32:500));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(symbols){
      await page.getByRole('tab',{name:'Combos'}).click();
      assert.equal(await page.locator('#glyph-heading').count(),0);
    } else {
      await page.getByLabel('Filter styles').fill('no-style-like-this');
      assert.ok(await page.locator('.tn-tool-copy').isDisabled());
      await page.getByLabel('Clear filter').click();
      await page.getByLabel('Clear text',{exact:true}).click();
      assert.equal(await input.inputValue(),'');
    }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS · both tools offline, 6 captures, clipboard and saved picks mocked');
} finally{
  await browser.close();
}
