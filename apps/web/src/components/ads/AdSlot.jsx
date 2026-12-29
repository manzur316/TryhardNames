import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ADSENSE_CLIENT, COLLECTION_SLOT, allowsCollectionAds } from '@/config/adsPhase1.js';
import { SITE_ORIGIN } from '@/seo/constants.js';
import './adSlot.css';

let loader;
function loadAdSense() {
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.id = 'tn-adsense';
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE_CLIENT;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        loader = null;
        reject(new Error('AdSense unavailable'));
      };
      document.head.append(script);
    });
  }
  return loader;
}

function CollectionAd({ path }) {
  const slot = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const unit = slot.current;
    if (!unit || !window.IntersectionObserver) {
      setFailed(true);
      return;
    }
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !unit.offsetWidth) return;
      observer.disconnect();
      loadAdSense().then(() => {
        if (cancelled || !unit.isConnected || window.location.pathname !== path) return;
        if (!unit.offsetWidth) return setFailed(true);
        (window.adsbygoogle ||= []).push({});
      }).catch(() => {
        if (!cancelled) setFailed(true);
      });
    }, { rootMargin: '400px 0px' });
    observer.observe(unit);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [path]);

  if (failed) return null;
  return (
    <aside className="tn-collection-ad" aria-label="Advertisements">
      <span aria-hidden="true">Advertisements</span>
      <ins ref={slot} className="adsbygoogle" data-ad-client={ADSENSE_CLIENT} data-ad-slot={COLLECTION_SLOT} />
    </aside>
  );
}

export default function AdSlot() {
  const { pathname } = useLocation();
  if (!ADSENSE_CLIENT || !allowsCollectionAds(pathname) || typeof window === 'undefined'
    || window.location.origin !== SITE_ORIGIN || window.top !== window.self) return null;
  return <CollectionAd key={pathname} path={pathname} />;
}
