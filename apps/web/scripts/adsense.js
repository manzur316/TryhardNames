// Verification is independent of ad delivery.
export function adsenseVerification(value = '') {
  const publisher = value.trim().replace(/^ca-/, '');
  if (!publisher) return null;
  if (!/^pub-(?!0{16}$)\d{16}$/.test(publisher)) {
    throw new Error('ADSENSE_PUBLISHER_ID must be a real pub- or ca-pub- ID with 16 digits.');
  }
  return {
    meta: '<meta name="google-adsense-account" content="ca-' + publisher + '">',
    adsTxt: 'google.com, ' + publisher + ', DIRECT, f08c47fec0942fa0\n',
  };
}

export function adsenseClient(env) {
  if (env.ADSENSE_ENABLED !== 'true') return null;
  const publisher = env.ADSENSE_PUBLISHER_ID?.trim().replace(/^ca-/, '');
  // The collections unit belongs to this publisher only.
  if (publisher !== 'pub-6167882091783844') {
    throw new Error('The collections ad unit requires the TryhardNames publisher ID.');
  }
  return 'ca-' + publisher;
}
