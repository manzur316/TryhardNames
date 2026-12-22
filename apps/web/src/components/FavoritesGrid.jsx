import React from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, Share2, Trash2, Heart, ArrowRight } from 'lucide-react';
import { useRemoveFavorite } from '@/hooks/useFavorites.js';
import { useToast } from '@/hooks/use-toast.js';
import { copyTextToClipboard } from '@/utils/clipboard.js';
import { useTransientKey } from '@/utils/interactionState.js';

function FavoritePick({ fav, account }) {
  const removeFavorite = useRemoveFavorite();
  const { toast } = useToast();
  const { key, trigger } = useTransientKey();
  const { name, category, gameType, gender, addedDate } = fav;
  const labels = [...new Set([category, gameType, gender].filter(Boolean))];
  const tone = /[^\w\s]/.test(name) ? 'violet' : /sweaty|tryhard|aggressive/i.test(category) ? 'red' : 'cyan';

  async function copy() {
    const result = await copyTextToClipboard(name);
    if (!result.ok) {
      toast({ title: 'Copy failed', description: 'Clipboard blocked by your browser.', variant: 'destructive' });
      return;
    }
    trigger('Copied');
    toast({ title: 'Copied', description: name + ' copied to clipboard.' });
  }
  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: 'Check out this gamer name!', text: name, url: window.location.origin });
    } catch (error) {
      if (error.name !== 'AbortError') toast({ title: 'Sharing failed. Try Copy instead.', variant: 'destructive' });
    }
  }

  return <article className="tn-neon-card" data-tone={tone}>
    <div className="tn-fav-name">
      <h2>{name}</h2>
      <button type="button" aria-label={'Remove ' + name} title="Remove"
        onClick={() => removeFavorite(fav.savedNameId || fav.id || fav.nameId || name)}>
        <Trash2 aria-hidden="true"/>
      </button>
    </div>
    <small>{labels.join(' · ')}</small>
    {account && Number.isFinite(Date.parse(addedDate)) && <time dateTime={addedDate}>{new Date(addedDate).toLocaleDateString()}</time>}
    <div className="tn-fav-actions">
      <button type="button" onClick={copy} aria-live="polite">
        {key ? <Check aria-hidden="true"/> : <Copy aria-hidden="true"/>}{key || 'Copy'}<span className="sr-only"> {name}</span>
      </button>
      <button type="button" onClick={share} aria-label={'Share ' + name} title="Share"><Share2 aria-hidden="true"/></button>
    </div>
  </article>;
}

export default function FavoritesGrid({ favorites, hasFavorites, account }) {
  if (!favorites.length) return <div className="tn-library-empty">
    <Heart className="mx-auto mb-4" aria-hidden="true"/>
    <h2>{hasFavorites ? 'No matching names' : 'No favorites yet'}</h2>
    <p>{hasFavorites ? 'Change your search or reset the filters.' : 'Save a name from the generator to keep it here.'}</p>
    {!hasFavorites && <Link to="/">Find a gaming name <ArrowRight aria-hidden="true"/></Link>}
  </div>;

  return <div className="tn-fav-picks">
    {favorites.map(fav => <FavoritePick key={fav.savedNameId || fav.id || fav.name} fav={fav} account={account}/>)}
  </div>;
}
