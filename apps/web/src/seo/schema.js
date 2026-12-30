import { absoluteUrl } from './paths.js';
import { DEFAULT_SITE_NAME } from './constants.js';
import { languages } from './locales.js';

const publisher = { '@type': 'Organization', '@id': absoluteUrl('/') + '#organization', name: DEFAULT_SITE_NAME, url: absoluteUrl('/') };

// Keep homepage metadata tied to its route, including after client navigation.
export function homeSchemas() {
  const url = absoluteUrl('/');
  return [
    {
      '@context': 'https://schema.org', ...publisher,
      logo: absoluteUrl('/og-image.png'),
      contactPoint: { '@type': 'ContactPoint', contactType: 'Customer Support', email: 'support@tryhardnames.com' },
    },
    {
      '@context': 'https://schema.org', '@type': 'WebSite', '@id': url + '#website',
      name: DEFAULT_SITE_NAME, url, inLanguage: Object.keys(languages), publisher,
    },
  ];
}

export function webApplicationSchema(name, url, description, lang) {
  return {
    '@context': 'https://schema.org', '@type': 'WebApplication', '@id': url + '#tool',
    name, url, description, inLanguage: lang, publisher,
    applicationCategory: 'UtilityApplication', operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
}

/**
 * JSON-LD helpers — Google-compliant FAQPage / BreadcrumbList
 */

/**
 * @param {Array<{ question: string, answer: string }>} pairs
 */
export function faqPageSchema(pairs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pairs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * @param {Array<{ name: string, path: string }>} items — paths are pathname suffixes e.g. /roblox-names
 */
export function breadcrumbListSchema(items) {
  const elements = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: absoluteUrl('/'),
    },
    ...items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 2,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  ];

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: elements,
  };
}
