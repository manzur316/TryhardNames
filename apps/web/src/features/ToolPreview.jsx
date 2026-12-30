import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Check, Copy, RefreshCw } from 'lucide-react';
import { FavoritesContext } from '@/contexts/FavoritesContext.jsx';
import { localizedPath } from '../seo/locales.js';
import { toolLabels } from './toolLabels.js';
import { toolNameFromState } from './toolName.js';
import './toolPreview.css';

export default function ToolPreview({ choices, symbols=false, onCopy, copiedId, primary, children, lang='en' }) {
  const t = toolLabels[lang];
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
  const next = symbols ? t.nextFrame : t.nextStyle;
  const label = saved ? t.remove : t.save;
  const other = symbols ? 'stylish' : 'symbols';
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
      setError(t.error);
    } finally {
      setSaving(false);
    }
  }

  return <div className="tn-preview">
    <div className="tn-tool-caption">
      <span>{current?.name || t.preview}</span>
      {favorites && <button type="button" className="tn-tool-save" disabled={saving || favorites.isLoading || !value.trim() || long}
        aria-pressed={Boolean(saved)} aria-label={label} title={long ? t.limit : label} onClick={bookmark}>
        <Bookmark size={24} fill={saved?'currentColor':'none'} aria-hidden="true"/>
      </button>}
    </div>
    <div className="tn-sample">
      <output aria-live="polite" dir="auto" data-long={value.length>26} tabIndex={value.length>26?0:undefined}>
        {value || t.filter}
      </output>
      <button type="button" className="tn-tool-copy" disabled={!value} onClick={()=>onCopy(value,copyKey)}>
        {copied?<Check size={21} aria-hidden="true"/>:<Copy size={21} aria-hidden="true"/>}
        {copied ? t.copied : t.copy}
      </button>
    </div>
    {(error || long) && <p role="status">{error || t.limit + '. ' + t.full}</p>}
    <div className="tn-entry">
      {children}
      <button type="button" className="tn-next" onClick={()=>setIndex((index+1)%choices.length)} disabled={choices.length<2}>
        <RefreshCw size={19} aria-hidden="true"/> {next}
      </button>
    </div>
    <div className="tn-crosslinks">
      <a href="#tool-library">{symbols ? t.browse : t.styles} ↓</a>
      <Link to={localizedPath(lang, other)}
        state={toolNameFromState(target) ? { styleName: target } : null}>
        {t[other]} <ArrowRight size={16} aria-hidden="true"/>
      </Link>
      <Link to="/gaming-passport#gp-alias" state={{ suggestedAlias }}>{t.identity} <ArrowRight size={16} aria-hidden="true"/></Link>
    </div>
  </div>;
}
