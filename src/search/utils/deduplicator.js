const BLOCKED_HOST_PARTS = [
  'tiktok.com',
  'x.com',
  'twitter.com',
  'wikipedia.org',
  'tripadvisor.com',
  'yelp.com',
  'yellowpages.com',
  'paginasamarillas',
  'zoominfo.com',
  'clutch.co',
  'sortlist.com',
  'goodfirms.co',
  'designrush.com',
  'hotfrog',
  'cylex',
  'mercadolibre.com',
  'amazon.com',
  'ebay.com',
  'shopify.com'
];

const ALLOWED_SOCIAL_RULES = {
  'linkedin.com': [
    /^\/company\/[^/]+\/?$/i
  ],
  'facebook.com': [
    /^\/[^/]+\/?$/i,
    /^\/profile\.php$/i
  ],
  'instagram.com': [
    /^\/[a-z0-9._-]+\/?$/i
  ],
  'youtube.com': [
    /^\/@[^/]+\/?$/i,
    /^\/channel\/[^/]+\/?$/i,
    /^\/c\/[^/]+\/?$/i
  ],
  'crunchbase.com': [
    /^\/organization\/[^/]+\/?$/i
  ]
};

export const normalizeHost = (url = '') => {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
};

export const getCanonicalWebsite = (url = '') => {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.hostname}`;
  } catch {
    return '';
  }
};

const isAllowedSocialUrl = (host, path) => {
  const matchedDomain = Object.keys(ALLOWED_SOCIAL_RULES).find(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );

  if (!matchedDomain) return false;

  return ALLOWED_SOCIAL_RULES[matchedDomain].some((regex) => regex.test(path));
};

export const isBlockedCandidateUrl = (url = '') => {
  try {
    const parsed = new URL(url);
    const host = normalizeHost(url);
    const path = parsed.pathname.toLowerCase();

    if (!/^https?:$/.test(parsed.protocol)) return true;
    if (!host) return true;

    // Permitir solo ciertas URLs útiles de redes/plataformas
    if (
      host === 'linkedin.com' || host.endsWith('.linkedin.com') ||
      host === 'facebook.com' || host.endsWith('.facebook.com') ||
      host === 'instagram.com' || host.endsWith('.instagram.com') ||
      host === 'youtube.com' || host.endsWith('.youtube.com') ||
      host === 'crunchbase.com' || host.endsWith('.crunchbase.com')
    ) {
      return !isAllowedSocialUrl(host, path);
    }

    // Bloqueo de hosts basura/irrelevantes
    if (BLOCKED_HOST_PARTS.some((part) => host === part || host.endsWith(`.${part}`))) {
      return true;
    }

    // Bloqueo por paths claramente informativos o listados
    if (/\/(blog|news|articulo|article|ranking|top|categoria|category|directory|list|listado|posts|feed|watch|reel|reels|p|explore|jobs|job|groups|events)\b/.test(path)) {
      return true;
    }

    return false;
  } catch {
    return true;
  }
};

export const dedupeCandidatesByDomain = (items = []) => {
  const map = new Map();

  for (const item of items) {
    if (!item?.url || isBlockedCandidateUrl(item.url)) continue;

    const host = normalizeHost(item.url);
    if (!host || map.has(host)) continue;

    map.set(host, item);
  }

  return [...map.values()];
};
