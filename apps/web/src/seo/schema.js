import { absoluteUrl } from './paths.js';

// Keep homepage metadata tied to its route, including after client navigation.
export function homeSchemas() {
  const url = absoluteUrl('/');
  const organization = { '@type': 'Organization', name: 'TryhardNames', url };
  return [
    {
      '@context': 'https://schema.org', ...organization,
      logo: absoluteUrl('/og-image.png'),
      contactPoint: { '@type': 'ContactPoint', contactType: 'Customer Support', email: 'support@tryhardnames.com' },
    },
    {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: 'TryhardNames', url,
      description: 'Generate gaming names, style your text and build a Gaming Passport.',
      applicationCategory: 'UtilityApplication', operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, author: organization,
    },
  ];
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
