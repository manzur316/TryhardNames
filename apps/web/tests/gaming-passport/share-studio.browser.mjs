// Render one component in a blank offline tab. No server, accounts, API or live share targets.
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFile,writeFile } from 'node:fs/promises';
import {join} from 'node:path';
import {formats} from '../../src/community/shareCard.js';

const { chromium }=await import(process.argv[2]||'playwright-core');
const root=fileURLToPath(new URL('../../',import.meta.url));
const out=join(root,'../../docs/design/share-review');
const bundle=await build({
  stdin:{ resolveDir:root, loader:'jsx',contents:`
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import Studio from './src/community/ShareStudio.jsx';
    import './src/gaming-passport/passport.css';
    const root = createRoot(document.querySelector('main'));
    window.events=[];
    window.draw=(props={})=>root.render(<Studio alias="Aster" slug="aster" platforms={3}
      progress={{rank:'diamond',xp:2500,level:7,badges:['collector'],archive:[{id:'2026-11',rank:3,xp:700}]}}
      position={5} onShare={kind=>events.push(kind)} {...props}/>);
    window.draw();` },
  define:{'process.env.NODE_ENV':'"production"'},
  loader:{'.woff2':'dataurl','.webp':'dataurl'},bundle:true,write:false,outdir:out,
});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
async function verify(){
  const page=await browser.newPage({ offline:true, reducedMotion:'reduce' });
  const errors=[];
  page.on('pageerror',err=>{console.error(err);errors.push(err.message);});
  page.setDefaultTimeout(20000);
  await page.setContent('<style>*{box-sizing:border-box}body{margin:0;background:#0e1013}</style><body class="dark"><main class="gp-workspace"></main></body>');
  const art=await readFile(join(root,'public/passport/ranks/diamond.webp'),'base64');
  await page.evaluate(art=>{
    const original=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
    Object.defineProperty(HTMLImageElement.prototype,'src',{...original,set(src){
      original.set.call(this,src==='/passport/ranks/diamond.webp'?'data:image/webp;base64,'+art:src);
    }});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text;}}});
    navigator.canShare=()=>true;
    navigator.share=async payload=>{
      if(window.cancelled) throw new DOMException('Canceled','AbortError');
      window.shared=[payload.files[0].type,payload.url];
    };
  },art);
  for(const file of bundle.outputFiles) {
    if(file.path.endsWith('.css'))await page.addStyleTag({content:file.text});
    else await page.addScriptTag({content:file.text});
  }
  await page.locator('summary').press('Enter');
  const img=page.locator('.gp-share-preview img');
  const consent=page.getByRole('checkbox');
  const download=page.getByText('Download PNG');
  const ready=async()=>{
    try{await img.waitFor(); await img.evaluate(el=>el.decode());}
    catch(error){console.log(await page.locator('main').innerText());throw error;}
  };
  for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
    await page.setViewportSize({width,height});
    await ready();
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:join(out,'studio-'+width+'.png'),fullPage:true});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  if(process.argv.includes('--captures')) {
    assert.deepEqual(errors,[]);
    return;
  }
  const cases=['profile','position','badge-collector','level','season-2026-11'];
  for(const kind of cases){
    await page.locator('select').selectOption(kind);
    for(const [format,dimensions] of Object.entries(formats)){
      console.log(kind,format);
      await page.locator('button[aria-pressed]').filter({hasText:format}).click();
      await ready();
      assert.deepEqual(await img.evaluate(x=>[x.naturalWidth,x.naturalHeight]),dimensions);
      assert.ok(await download.isDisabled());
      await consent.check();
      if((kind==='profile'&&format==='Wide')||(kind==='level'&&format==='Post')||(kind==='season-2026-11'&&format==='Story')){
        const [file]=await Promise.all([page.waitForEvent('download'),download.click()]);
        const bytes=await readFile(await file.path());
        assert.equal(bytes.toString('ascii',1,4),'PNG');
        assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],dimensions);
        await writeFile(join(out,'sample-'+format+'.png'),bytes);
      }
    }
  }
  await page.getByText('Copy link').click();
  await page.getByText('Share card').click();
  const url='https://www.tryhardnames.com/id/aster?ref=passport';
  assert.deepEqual(await page.evaluate(()=>[window.copied,window.shared]),[url,['image/png',url]]);
  await page.evaluate(()=>{window.cancelled=true;});
  await page.getByText('Share card').click();
  await page.getByText('Sharing canceled.').waitFor();
  assert.deepEqual(await page.evaluate(()=>window.events),['download','download','download','copy','share']);
  await page.evaluate(()=>{document.body.className=''; window.draw({alias:'<✨>'.repeat(24),progress:null,platforms:0,position:null});});
  await page.locator('select option:only-child').waitFor({state:'attached'});
  await ready();
  assert.ok(await download.isDisabled());
  await page.evaluate(()=>window.draw({slug:null}));
  await page.locator('summary').waitFor({state:'detached'});
  assert.deepEqual(errors,[]);
  console.log('PASS · 15 combinations, 3 sizes, 3 PNGs, consent, mocked shares, unavailable progress and unpublished state');
}
try{
  await verify();
}finally{
  await browser.close();
}
