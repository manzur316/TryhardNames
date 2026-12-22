import React from 'react';
import { Heart, Tags, Gamepad2, Clock } from 'lucide-react';

function breakdown(items, field) {
  const counts = new Map();
  for (const item of items) {
    const label = item[field] || 'General';
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}

export default function FavoritesStats({ favorites, account }) {
  if (!favorites.length) return null;
  const categories = breakdown(favorites, 'category');
  const games = breakdown(favorites, 'gameType');
  const latest = favorites.reduce((a, b) => Date.parse(a.addedDate) > Date.parse(b.addedDate) ? a : b);
  return <section aria-label="Collection summary">
    <div className="tn-fav-stats">
      <div className="tn-neon-card"><Heart aria-hidden="true"/><div>Saved picks<strong>{favorites.length}</strong></div></div>
      <div className="tn-neon-card" data-tone="violet"><Tags aria-hidden="true"/>
        <div>{categories[0][1] === categories[1]?.[1] ? 'Categories' : 'Top category'}
          <strong>{categories[0][1] === categories[1]?.[1] ? categories.length : categories[0][0]}</strong>
        </div>
      </div>
      <div className="tn-neon-card" data-tone="red">
        {account ? <><Clock aria-hidden="true"/><div>Latest addition<strong>{latest.name}</strong></div></>
          : <><Gamepad2 aria-hidden="true"/><div>Sources<strong>{games.length}</strong></div></>}
      </div>
    </div>
    <details className="tn-fav-details">
      <summary>Collection breakdown</summary>
      {[['Category', categories], ['Source', games]].map(([title, values]) =>
        <div key={title}><h3>{title}</h3>{values.slice(0,5).map(([label, count]) =>
          <div key={label}>{label}<meter aria-label={label} min="0" max={favorites.length} value={count}/>{count}</div>
        )}</div>
      )}
    </details>
  </section>;
}
