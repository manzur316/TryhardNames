// Compile the actual controls in memory. No server, account, session or network.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const root = fileURLToPath(new URL('../../',import.meta.url));
const out = process.argv[3];
if (out) await mkdir(out,{recursive:true});
const { outputFiles } = await build({
  stdin:{resolveDir:root,loader:'jsx',contents:`
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import Settings from './src/gaming-passport/components/DiscoverySettings.jsx';
    import './src/gaming-passport/components/publication.css';
    import './src/gaming-passport/passport.css';
    const root=createRoot(document.querySelector('main'));
    window.calls=[];
    window.changes=0;
    window.addEventListener('passport-discovery-saved',()=>window.changes++);
    window.render=(id='first',disabled=false)=>root.render(<Settings id={id} disabled={disabled}/>);
    window.render();
  `},
  plugins:[{name:'in-memory-rpc',setup(builder){
    builder.onResolve({filter:/^@\/lib\/supabase\/client\.js$/},()=>({path:'stub',namespace:'rpc'}));
    builder.onLoad({filter:/.*/,namespace:'rpc'},()=>({contents:`
      export async function getSupabaseRuntime() {
        return {client:{rpc:(name,args)=>new Promise(resolve=>window.calls.push({name,args,resolve}))}};
      }
    `}));
  }}],
  define:{'process.env.NODE_ENV':'"production"'},bundle:true,write:false,outdir:'unused',
});
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
  const page=await browser.newPage({offline:true,serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:'reduce'});
  const failures=[];
  page.on('pageerror',e=>failures.push(e.message));
  page.on('request',r=>failures.push(r.url()));
  page.setDefaultTimeout(5000);
  await page.setContent(`<!doctype html><style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{display:grid;place-items:center;background:#080a14;min-height:100vh}
    main{padding:24px;display:grid;line-height:1.5}
    button{background:transparent;border-style:solid;border-width:1px;font:inherit}
  </style><main role="dialog" class="gp-publication-dialog"></main>`);
  for (const f of outputFiles) {
    if (f.path.endsWith('.css')) await page.addStyleTag({content:f.text});
    else await page.addScriptTag({content:f.text});
  }
  const listing=page.getByRole('checkbox',{name:/List my public/});
  const search=page.getByRole('checkbox',{name:/Allow search engines/});
  const keep=page.getByRole('button',{name:'Keep listing'});
  const remove=page.getByRole('button',{name:'Remove listing'});
  const triggerFocus=()=>page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  const both={listed:true,searchable:true};
  const none={listed:false,searchable:false};
  const indexed={listed:false,searchable:true};
  const listed={listed:true,searchable:false};
  let next=0;
  async function pending(args) {
    const index=next++;
    await page.waitForFunction(i=>window.calls.length>i,index);
    assert.deepEqual(await page.evaluate(i=>{
      const {name,args}=window.calls[i];
      return [name,args];
    },index),['discovery_preferences',args]);
    return data=>page.evaluate(([i,data])=>window.calls[i].resolve(data ? {data} : {error:{code:'offline'}}),[index,data]);
  }
  const read=()=>pending({p_id:'first'});
  async function verify(expected) {
    await page.locator('fieldset[aria-busy=false]').waitFor();
    assert.equal(await listing.isChecked(),expected.listed);
    assert.equal(await search.isChecked(),expected.searchable);
    assert.equal(await page.evaluate(()=>window.calls.length),next);
    assert(await listing.isEnabled() && await search.isEnabled());
  }
  async function layout(stage,width,height) {
    await page.setViewportSize({width,height});
    const sizes=await page.evaluate(async()=>{
      await document.fonts.ready;
      return [innerWidth,document.documentElement.scrollWidth,document.querySelector('main').scrollWidth,
        document.querySelector('main').clientWidth];
    });
    assert.equal(sizes[0],width);
    assert.equal(sizes[1],width);
    assert.equal(sizes[2],sizes[3]);
    if (out) await page.screenshot({path:join(out,stage+'-'+width+'.png')});
  }

  const initial=await read();
  assert(await listing.isDisabled() && await search.isDisabled());
  await initial(none);
  await verify(none);
  await layout('settings',390,844);
  // A concurrent tab enables indexing while the current view still shows it off.
  await listing.click();
  const save=await pending({p_id:'first',p_listed:true});
  assert(await search.isDisabled());
  await triggerFocus();
  await save(both);
  await (await read())(both);
  await verify(both);
  assert.equal(await page.evaluate(()=>window.changes),1);

  await listing.press('Space');
  await keep.waitFor();
  assert(await keep.evaluate(el=>el===document.activeElement));
  await verify(both);
  for (const [w,h] of [[390,844],[768,1024],[1440,900],[320,650]]) await layout('confirmation',w,h);
  await keep.press('Enter');
  assert(await listing.evaluate(el=>el===document.activeElement));
  await verify(both);
  // Withdrawing indexing remains direct, even with a listing prompt open.
  await listing.click();
  await keep.waitFor();
  await search.click();
  await (await pending({p_id:'first',p_searchable:false}))(listed);
  await verify(listed);
  assert.equal(await remove.count(),0);
  await listing.press('Space');
  await remove.press('Enter');
  await (await pending({p_id:'first',p_listed:false}))(indexed);
  await verify(indexed);

  // An ambiguous failure is followed by a read, never a second write.
  await search.click();
  await (await pending({p_id:'first',p_searchable:false}))(null);
  await (await read())(none);
  await verify(none);
  await search.click();
  await (await pending({p_id:'first',p_searchable:true}))(none);
  await (await read())(none);
  await page.getByText(/Change not applied/).waitFor();
  await verify(none);
  await listing.click();
  await (await pending({p_id:'first',p_listed:true}))(null);
  await (await read())({listed:'true',searchable:false});
  await page.getByText(/Could not confirm the change/).waitFor();
  assert(await listing.isDisabled() && await search.isDisabled());
  await page.getByRole('button',{name:'Retry'}).click();
  await (await read())(listed);
  await verify(listed);
  // Only the newest visible-tab response can update the controls.
  await triggerFocus();
  const oldRead=await read();
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await (await read())(both);
  await oldRead(none);
  await verify(both);
  await triggerFocus();
  const oldId=await read();
  await page.evaluate(()=>window.render('second'));
  await (await pending({p_id:'second'}))(indexed);
  await oldId(both);
  await verify(indexed);
  await page.evaluate(()=>window.render('second',true));
  await page.locator('fieldset:disabled').waitFor();
  assert(await listing.isDisabled() && await search.isDisabled());
  assert.deepEqual(failures,[]);
  console.log('PASS · independent writes, confirmation, retry, focus, stale responses and 4 widths.');
} finally {
  await browser.close();
}
