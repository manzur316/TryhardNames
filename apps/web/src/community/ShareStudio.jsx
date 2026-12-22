import React, { useEffect, useId, useState } from 'react';
import { ChevronDown, Copy, Download, Image as Picture, QrCode, Share2 } from 'lucide-react';
import { formats, knownRank, renderShareCard, shareCards, shareTarget } from './shareCard.js';
import backdrop from './horizon.webp';
import './shareStudio.css';

export default function ShareStudio(props) {
  const [open,setOpen]=useState(false);
  if (!shareTarget(props.slug)) return null;
  // Retain the selection and native share outcome across focus changes. Never
  // expose or send the previous image during a permission check.
  return <details className="gp-share" style={props.checking ? { display:'none' } : undefined} onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary><Picture size={19}/> Share studio <ChevronDown size={18}/></summary>
    {open && <Composer key={JSON.stringify([props.slug,props.progress?.shared,props.progress?.rank])} {...props}/>}
  </details>;
}

function Composer(props) {
  const [selection,select]=useState('profile');
  const [format,resize]=useState('Wide');
  const [withCode,setCode]=useState(false);
  const [includePrivateRank,setRank]=useState(false);
  const cards=shareCards({...props,includePrivateRank});
  const card=cards.find(c=>c.id===selection) || cards[0];
  const key=JSON.stringify([card,format,withCode]);
  const canIncludeRank=card.id==='profile' && props.progress?.shared!==true
    && knownRank(props.progress?.rank);
  return <div className="gp-share-layout">
    <div className="gp-share-choices">
      <label>Card
        <select value={card.id} onChange={e=>select(e.target.value)}>
          {cards.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <div role="group" aria-label="Image format">
        {Object.entries(formats).map(([id,[w,h]])=><button type="button" key={id}
          aria-pressed={format===id} onClick={()=>resize(id)}>
          <span style={{aspectRatio:w/h}} aria-hidden="true"/>{id}<small>{w} × {h}</small>
        </button>)}
      </div>
      <label className="gp-share-option">
        <input type="checkbox" checked={withCode} onChange={e=>setCode(e.target.checked)}/>
        <span><QrCode size={16} aria-hidden="true"/> Add profile QR code</span>
      </label>
      {canIncludeRank && <label className="gp-share-option">
        <input type="checkbox" checked={includePrivateRank} onChange={e=>setRank(e.target.checked)}/>
        Include my private rank on this image
      </label>}
    </div>
    <Preview key={key} card={card} format={format} withCode={withCode} checking={props.checking} onShare={props.onShare}/>
  </div>;
}

function Preview({ card,format,withCode,checking,onShare }) {
  const id=useId();
  const [allowed,confirm]=useState(false);
  const [image,setImage]=useState(null);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const [retry,reload]=useState(0);
  const [failed,fail]=useState(false);
  const [source]=useState(card);
  const url=shareTarget(source.slug);
  const [w,h]=formats[format];
  useEffect(()=>{
    let active=true;
    let href;
    fail(false);
    renderShareCard(source,format,backdrop,withCode).then(blob=>{
      if (!active) return;
      href=URL.createObjectURL(blob);
      const file=new File([blob],[source.slug,source.id,format.toLowerCase()].join('-')+(withCode?'-qr':'')+'.png',{type:'image/png'});
      setImage({href,file});
    }).catch(()=>{ if(active) fail(true); });
    return ()=>{ active=false; if(href) URL.revokeObjectURL(href); };
  },[source,format,withCode,retry]);

  async function send(kind){
    if (checking || !allowed || !image || busy) return;
    setBusy(true);
    setMessage('');
    try{
      if(kind==='copy') await navigator.clipboard.writeText(url);
      else if(kind==='download'){
        const a=document.createElement('a');
        a.href=image.href;
        a.download=image.file.name;
        a.click();
      } else {
        const payload={ title:'Gaming Passport',url };
        if(navigator.canShare?.({files:[image.file]})) payload.files=[image.file];
        await navigator.share(payload);
      }
      setMessage({download:'PNG download requested.',copy:'Public link copied.',share:'Sent to your share menu.'}[kind]);
    }catch(error){
      setMessage(error.name==='AbortError'?'Sharing canceled.':'Could not finish. Download the image or copy the address manually.');
      return;
    }finally{
      setBusy(false);
    }
    // Aggregation must never cause a successful user action to be retried.
    Promise.resolve().then(()=>onShare?.(kind)).catch(()=>{});
  }

  const description=[source.title,source.hero,source.identity,'@'+source.slug,source.detail,source.rank,withCode && 'QR code to '+url].filter(Boolean);
  const disabled=checking || !allowed || !image || busy;
  return <>
    <div className="gp-share-preview">
      {image ? <img src={image.href} width={w} height={h} alt={[...new Set(description)].join(' · ')}/>
        : failed ? <button type="button" onClick={()=>reload(n=>n+1)}>Preview unavailable. Retry</button>
          : <span role="status">Rendering on this device…</span>}
    </div>
    <div className="gp-share-actions">
      {withCode && <p className="gp-share-destination">Anyone who scans this code can open your public Passport at <bdi>{url}</bdi></p>}
      <label><input type="checkbox" checked={allowed} disabled={!image || busy} onChange={e=>confirm(e.target.checked)}/>
        I’m comfortable sharing the public link and all details shown on this card.</label>
      <p id={id}>This local preview can include progress hidden on your public page. Copies can outlive it. Your visibility settings won’t change.</p>
      <button className="gp-share-download" type="button" disabled={disabled} aria-describedby={id} onClick={()=>send('download')}>
        <Download size={18}/>Download PNG
      </button>
      <div>
        <button type="button" disabled={disabled} onClick={()=>send('copy')}><Copy size={16}/>Copy link</button>
        {typeof navigator.share==='function' && <button type="button" disabled={disabled} onClick={()=>send('share')}>
          <Share2 size={16}/>{image && navigator.canShare?.({files:[image.file]})?'Share card':'Share link'}
        </button>}
      </div>
      {allowed && <input aria-label="Public link" value={url} readOnly onFocus={e=>e.target.select()}/>}
      <output aria-live="polite">{message}</output>
    </div>
  </>;
}
