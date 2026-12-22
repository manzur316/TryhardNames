import React, { useEffect, useState } from 'react';
import { Check, Copy, RefreshCw, TrendingUp } from 'lucide-react';
import { copyTextToClipboard } from '@/utils/clipboard.js';
import { useAsyncLock, useTransientKey } from '@/utils/interactionState.js';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import { orderPicks } from './identity/namePicks.js';
import { communityEnabled } from '../config/communityRelease.js';
import './identity/trending.css';

async function recordPick(id) {
  if(!communityEnabled || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  try {
    const key = 'tn-copied-' + id;
    if (Date.now() - Number(sessionStorage.getItem(key)) < 3600000) return;
    const {client} = await getSupabaseRuntime();
    const result = await client?.rpc('home_name_picks',{pick:id});
    if (result && !result.error) sessionStorage.setItem(key, String(Date.now()));
  } catch { /* A clipboard operation is independent of aggregate counts. */ }
}

function CopyPick({item, featured}) {
  const {locked,run} = useAsyncLock();
  const {key,trigger} = useTransientKey();
  const Icon = key === 'Copied' ? Check : key ? RefreshCw : Copy;
  const copy = () => run(async () => {
    const {ok} = await copyTextToClipboard(item.name);
    trigger(ok ? 'Copied' : 'Retry');
    if(ok) recordPick(item.id);
  });
  return <button type="button" disabled={locked} onClick={copy} title={key || 'Copy '+item.name}
    aria-label={(key || 'Copy') + ' ' + item.name}>
    <Icon aria-hidden="true"/>
    <span aria-live="polite" className={featured ? '' : 'sr-only'}>{key || 'Copy Name'}</span>
  </button>;
}

export default function TrendingNamesSection() {
  const [{items,live},setPicks] = useState(() => orderPicks(null));
  useEffect(() => {
    if (!communityEnabled) return;
    let current=true;
    async function load() {
      try {
        const {client} = await getSupabaseRuntime();
        if (!client || !current) return;
        const {data,error} = await client.rpc('home_name_picks');
        if (current && !error) setPicks(orderPicks(data));
      } catch { /* The editorial selection remains available offline. */ }
    }
    load();
    return () => { current=false; };
  },[]);
  return <section className="tn-picks" aria-labelledby="tn-picks-title">
    <header>
      <h2 id="tn-picks-title"><TrendingUp aria-hidden="true"/>{live ? 'Trending Tryhard Names' : 'Featured Tryhard Names'}</h2>
      <p>{live ? 'Most copied from these picks in the last 24 hours' : 'Eight handpicked names to copy or make your own'}</p>
    </header>
    <div className="tp-grid">{items.map((item,i) => {
      const featured = i===0;
      return <article key={item.id} data-tone={item.tone} className={featured ? 'tp-lead' : 'tn-neon-card'}>
        {featured && <span className="tp-ribbon">{live ? 'Most copied' : 'Featured pick'}</span>}
        <div>
          <h3 style={{'--chars':Array.from(item.name).length}}>{item.name}</h3>
          <p>{item.category}</p>
        </div>
        <CopyPick item={item} featured={featured}/>
      </article>;
    })}</div>
  </section>;
}
