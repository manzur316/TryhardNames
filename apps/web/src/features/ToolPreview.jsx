import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Check, Copy, RefreshCw } from 'lucide-react';
import { FavoritesContext } from '@/contexts/FavoritesContext.jsx';
import './toolPreview.css';

export default function ToolPreview({ choices, symbols=false, onCopy, copiedId, primary, children }) {
  const [index, setIndex]=useState(0);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const favorites=useContext(FavoritesContext);
  const start=choices.findIndex(item=>item.id===(symbols?'sym3':'mathSansSerifBoldItalic'));
  const current=choices.length ? choices[(index+Math.max(0,start))%choices.length] : null;
  const value=current?.text || '';
  const saved=!!value && favorites?.isFavorite(value);
  const copyKey='featured-'+current?.id+'-'+value;
  const copied=copyKey===copiedId;
  const name=symbols?'frame':'style';
  const label=saved?'Remove from saved picks':'Save to picks';
  const long=value.trim().length>80;
  const target=primary.trim();
  const suggestedAlias=target.length<=64 ? target : '';

  async function bookmark(){
    setSaving(true);
    setError('');
    try {
      if(saved) await favorites.removeFavorite(value);
      else await favorites.addFavorite(value, symbols?'Symbols':'Stylish text');
    } catch {
      setError('Could not update saved picks.');
    } finally {
      setSaving(false);
    }
  }

  return <div className="tn-preview">
    <div className="tn-tool-caption">
      <span>{current?.name || 'Preview'}</span>
      {favorites && <button type="button" className="tn-tool-save" disabled={saving || favorites.isLoading || !value.trim() || long}
        aria-pressed={Boolean(saved)} aria-label={label} title={long?'Saved picks support up to 80 characters':label} onClick={bookmark}>
        <Bookmark size={24} fill={saved?'currentColor':'none'} aria-hidden="true"/>
      </button>}
    </div>
    <div className="tn-sample">
      <output aria-live="polite" dir="auto" data-long={value.length>26} tabIndex={value.length>26?0:undefined}>
        {value || 'Try a different filter'}
      </output>
      <button type="button" className="tn-tool-copy" disabled={!value} onClick={()=>onCopy(value,copyKey)}>
        {copied?<Check size={21} aria-hidden="true"/>:<Copy size={21} aria-hidden="true"/>}
        {copied?'Copied':'Copy'}
      </button>
    </div>
    {(error || long) && <p role="status">{error || 'Saved picks support up to 80 characters. You can still copy the full result.'}</p>}
    <div className="tn-entry">
      {children}
      <button type="button" className="tn-next" onClick={()=>setIndex((index+1)%choices.length)} disabled={choices.length<2}>
        <RefreshCw size={19} aria-hidden="true"/> Next {name}
      </button>
    </div>
    <div className="tn-crosslinks">
      <a href="#tool-library">{symbols?'Browse all symbols':'Filter styles'} ↓</a>
      <Link to={symbols?'/stylish-text-generator':'/nickname-symbols'}
        state={/^[a-z0-9]{1,32}$/i.test(target) ? { styleName: target } : null}>
        {symbols?'Stylish text':'Nickname symbols'} <ArrowRight size={16} aria-hidden="true"/>
      </Link>
      <Link to="/gaming-passport#gp-alias" state={{ suggestedAlias }}>Build an Identity Kit <ArrowRight size={16} aria-hidden="true"/></Link>
    </div>
  </div>;
}
