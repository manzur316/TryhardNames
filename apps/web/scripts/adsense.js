// Ownership verification only. This never injects an ad script or enables ad slots.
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
