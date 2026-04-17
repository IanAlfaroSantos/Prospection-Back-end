import axios from 'axios';

const BRAVE_ENDPOINT = 'https://api.search.brave.com/res/v1/web/search';

const COUNTRY_MAP = {
  argentina: 'AR', australia: 'AU', austria: 'AT', belgica: 'BE', 'bélgica': 'BE',
  brazil: 'BR', brasil: 'BR', canada: 'CA', 'canadá': 'CA', chile: 'CL',
  dinamarca: 'DK', finlandia: 'FI', france: 'FR', francia: 'FR', germany: 'DE',
  alemania: 'DE', grecia: 'GR', hongkong: 'HK', 'hong kong': 'HK', india: 'IN',
  indonesia: 'ID', italia: 'IT', japan: 'JP', japon: 'JP', 'japón': 'JP',
  korea: 'KR', corea: 'KR', malaysia: 'MY', malasia: 'MY', mexico: 'MX',
  'méxico': 'MX', netherlands: 'NL', paisesbajos: 'NL', 'países bajos': 'NL',
  'new zealand': 'NZ', noruega: 'NO', china: 'CN', polonia: 'PL', portugal: 'PT',
  philippines: 'PH', filipinas: 'PH', russia: 'RU', rusia: 'RU', 'saudi arabia': 'SA',
  'arabia saudita': 'SA', 'south africa': 'ZA', sudafrica: 'ZA', 'sudáfrica': 'ZA',
  spain: 'ES', españa: 'ES', espana: 'ES', sweden: 'SE', suecia: 'SE',
  switzerland: 'CH', suiza: 'CH', taiwan: 'TW', turkey: 'TR', turquia: 'TR',
  'turquía': 'TR', 'united kingdom': 'GB', uk: 'GB', 'reino unido': 'GB',
  'united states': 'US', usa: 'US', 'estados unidos': 'US'
};

const SUPPORTED_COUNTRIES = new Set(Object.values(COUNTRY_MAP));
const SUPPORTED_LANGS = new Set([
  'ar','bg','bn','ca','cs','da','de','el','en','es','et','fa','fi','fr','he','hi','hr','hu',
  'id','it','ja','ko','lt','lv','ms','nl','no','pl','pt','ro','ru','sk','sl','sr','sv','ta',
  'te','th','tr','uk','vi','zh-hans','zh-hant'
]);

const normalizeCountryCode = (value = '') => {
  const trimmed = String(value || '').trim();
  if (!trimmed) return 'ALL';
  const upper = trimmed.toUpperCase();
  if (SUPPORTED_COUNTRIES.has(upper)) return upper;
  const mapped = COUNTRY_MAP[trimmed.toLowerCase()];
  return mapped && SUPPORTED_COUNTRIES.has(mapped) ? mapped : 'ALL';
};

const normalizeLanguage = (value = '') => {
  const trimmed = String(value || '').trim().toLowerCase();
  return SUPPORTED_LANGS.has(trimmed) ? trimmed : 'es';
};

const cleanUrl = (value = '') => {
  try {
    const parsed = new URL(value);
    if (!/^https?:$/i.test(parsed.protocol)) return '';
    return parsed.toString();
  } catch {
    return '';
  }
};

const mapResults = (response) => {
  const results = response.data?.web?.results || [];
  return results
    .map((item) => ({
      url: cleanUrl(item.url || item.url_display || ''),
      title: String(item.title || '').trim(),
      snippet: String(item.description || item.snippet || '').trim()
    }))
    .filter((item) => item.url && item.title);
};

export const searchBrave = async (query, { count = 10, country = 'ALL', searchLang = 'es' } = {}) => {
  const apiKey = process.env.BRAVE_SEARCH_API_KEY;
  if (!apiKey) throw new Error('Missing BRAVE_SEARCH_API_KEY');

  const normalizedCountry = normalizeCountryCode(country);
  const normalizedLang = normalizeLanguage(searchLang);
  const baseParams = {
    q: query,
    count: Math.min(Math.max(Number(count) || 10, 1), 20),
    search_lang: normalizedLang
  };

  const paramsWithCountry = normalizedCountry !== 'ALL'
    ? { ...baseParams, country: normalizedCountry }
    : baseParams;

  try {
    const response = await axios.get(BRAVE_ENDPOINT, {
      timeout: 15000,
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip',
        'X-Subscription-Token': apiKey
      },
      params: paramsWithCountry
    });

    return mapResults(response);
  } catch (error) {
    const status = error.response?.status;
    if (status === 422 && paramsWithCountry.country) {
      console.warn(`[Prospection] Brave rejected country=${paramsWithCountry.country}. Retrying without country filter.`);
      const retryResponse = await axios.get(BRAVE_ENDPOINT, {
        timeout: 15000,
        headers: {
          Accept: 'application/json',
          'Accept-Encoding': 'gzip',
          'X-Subscription-Token': apiKey
        },
        params: baseParams
      });
      return mapResults(retryResponse);
    }

    throw new Error(`Brave ${status || 'request_failed'}: ${error.response?.data?.error?.detail || error.message}`);
  }
};
