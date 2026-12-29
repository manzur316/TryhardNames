import React, { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import { communityEnabled } from '../config/communityRelease.js';
import { allowsMeasurement } from './metrics.js';
import { dailyViewToken, validCount } from './profileViews.js';

const number = new Intl.NumberFormat('en');

export default function ProfileViews({ slug, owner = false, visit = false }) {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    if (!communityEnabled || !slug) return;
    let active = true;
    let busy = false;
    let recorded = false;
    async function refresh() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const { client } = await getSupabaseRuntime();
        if (!client || !active || document.hidden) return;
        let token = null;
        if (visit && !owner && !recorded && allowsMeasurement()) {
          try { token = dailyViewToken(slug, window.localStorage); }
          catch { /* Storage or secure random IDs unavailable. */ }
        }
        const { data, error } = await client.rpc('passport_view_count', { p_slug: slug, p_token: token });
        if (!active || error) return;
        recorded = true;
        setStats(validCount(data?.total) ? { slug, ...data } : null);
      } catch { /* A failed measurement must not block the Passport. */ }
      finally { busy = false; }
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    const timer = owner ? window.setInterval(refresh, 60000) : null;
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [slug, owner, visit]);

  if (stats?.slug !== slug || !stats) return null;
  return <span className="gp-view-count" title="One visit per browser per UTC day">
    <Eye size={16} aria-hidden="true"/>
    <span><strong>{number.format(stats.total)}</strong> profile {stats.total === 1 ? 'view' : 'views'}</span>
    {owner && validCount(stats.today) && validCount(stats.week) && <>
      <span><strong>{number.format(stats.today)}</strong> today (UTC)</span>
      <span><strong>{number.format(stats.week)}</strong> last 7 days</span>
    </>}
  </span>;
}
