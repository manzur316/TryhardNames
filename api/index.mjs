import app from '../apps/api/src/app.js';
import { communityEnabled } from '../apps/web/src/config/communityRelease.js';

function getApiPath(value) {
  if (Array.isArray(value)) {
    return value.join('/');
  }
  return typeof value === 'string' ? value : '';
}

function appendQuery(params, key, value) {
  if (Array.isArray(value)) {
    value.forEach((entry) => params.append(key, entry));
    return;
  }
  if (value != null) {
    params.append(key, String(value));
  }
}

export default function handler(req, res) {
  const apiPath = getApiPath(req.query?.apiPath);
  // The public HTML rewrites have a view and no apiPath. Never intercept
  // provider callbacks or existing /api/* requests that include a view query.
  if (communityEnabled && !apiPath && req.query?.view) {
    return import('../apps/api/src/services/communityPage.mjs').then(({ default: render }) => render(req, res));
  }

  if (apiPath) {
    const params = new URLSearchParams();
    Object.entries(req.query || {}).forEach(([key, value]) => {
      if (key !== 'apiPath') {
        appendQuery(params, key, value);
      }
    });

    const query = params.toString();
    req.url = `/api/${apiPath}${query ? `?${query}` : ''}`;
  }

  return app(req, res);
}
