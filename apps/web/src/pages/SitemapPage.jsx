import './infoPages.css';
import React, { useEffect } from 'react';
import { generateSitemap } from '@/utils/sitemapGenerator.js';

const SitemapPage = () => {
  useEffect(() => {
    document.title = 'sitemap.xml';
  }, []);

  return (
    <pre className="tn-info tn-info-panel mx-auto max-w-6xl text-sm font-mono overflow-x-auto min-h-screen">
      {generateSitemap()}
    </pre>
  );
};

export default SitemapPage;