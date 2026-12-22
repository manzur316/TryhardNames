import { getSitemapUrls } from '../utils/sitemapGenerator.js';

// GamingPassportPage renders its public guide only during the anonymous build.
// Authentication, the owner workspace and user-created profiles are never snapshotted.
export const getPrerenderPaths = () => getSitemapUrls().map(({ path }) => path);

export const prerenderDestination = path => path === '/' ? '/index.html' : path + '.html';
