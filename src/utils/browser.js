import axios from 'axios';

const BRAVE_ENDPOINT = 'https://api.search.brave.com/res/v1/web/search';

const cleanWebsite = (value = '') => {
    try {
        const parsed = new URL(value);
        if (!/^https?:$/.test(parsed.protocol)) return '';
        return parsed.toString();
    } catch {
        return '';
    }
};

const COUNTRY_MAP = {
    argentina: 'AR',
    australia: 'AU',
    austria: 'AT',
    belgica: 'BE',
    bélgica: 'BE',
    brazil: 'BR',
    brasil: 'BR',
    canada: 'CA',
    canadá: 'CA',
    chile: 'CL',
    dinamarca: 'DK',
    finlandia: 'FI',
    france: 'FR',
    francia: 'FR',
    germany: 'DE',
    alemania: 'DE',
    grecia: 'GR',
    hongkong: 'HK',
    'hong kong': 'HK',
    india: 'IN',
    indonesia: 'ID',
    italia: 'IT',
    japan: 'JP',
    japon: 'JP',
    japón: 'JP',
    korea: 'KR',
    corea: 'KR',
    malaysia: 'MY',
    malasia: 'MY',
    mexico: 'MX',
    méxico: 'MX',
    netherlands: 'NL',
    paisesbajos: 'NL',
    'países bajos': 'NL',
    'new zealand': 'NZ',
    noruega: 'NO',
    china: 'CN',
    polonia: 'PL',
    portugal: 'PT',
    philippines: 'PH',
    filipinas: 'PH',
    russia: 'RU',
    rusia: 'RU',
    'saudi arabia': 'SA',
    'arabia saudita': 'SA',
    'south africa': 'ZA',
    'sudafrica': 'ZA',
    'sudáfrica': 'ZA',
    spain: 'ES',
    españa: 'ES',
    espana: 'ES',
    sweden: 'SE',
    suecia: 'SE',
    switzerland: 'CH',
    suiza: 'CH',
    taiwan: 'TW',
    turkey: 'TR',
    turquia: 'TR',
    turquía: 'TR',
    'united kingdom': 'GB',
    uk: 'GB',
    'reino unido': 'GB',
    'united states': 'US',
    usa: 'US',
    'estados unidos': 'US'
};

const normalizeCountryCode = (value = '') => {
    if (!value) return 'ALL';

    const trimmed = String(value).trim();

    if (/^[A-Z]{2}$/.test(trimmed)) {
        const supported = [
            'AR', 'AU', 'AT', 'BE', 'BR', 'CA', 'CL', 'DK', 'FI', 'FR', 'DE', 'GR', 'HK',
            'IN', 'ID', 'IT', 'JP', 'KR', 'MY', 'MX', 'NL', 'NZ', 'NO', 'CN', 'PL', 'PT',
            'PH', 'RU', 'SA', 'ZA', 'ES', 'SE', 'CH', 'TW', 'TR', 'GB', 'US', 'ALL'
        ];
        return supported.includes(trimmed) ? trimmed : 'ALL';
    }

    const normalized = trimmed.toLowerCase();
    return COUNTRY_MAP[normalized] || 'ALL';
};

export const searchDuckDuckGo = async (query, options = {}) => {
    const apiKey = process.env.BRAVE_SEARCH_API_KEY;
    if (!apiKey) {
        console.error('[Brave Search] Missing BRAVE_SEARCH_API_KEY');
        return [];
    }

    const {
        count = 10,
        offset = 0,
        country = 'ALL',
        searchLang = 'es'
    } = options;

    try {
        const response = await axios.get(BRAVE_ENDPOINT, {
            timeout: 12000,
            headers: {
                Accept: 'application/json',
                'X-Subscription-Token': apiKey
            },
            params: {
                q: query,
                count: Math.min(Math.max(Number(count) || 10, 1), 20),
                offset: Math.min(Math.max(Number(offset) || 0, 0), 9),
                ...(normalizeCountryCode(country) !== 'ALL' ? { country: normalizeCountryCode(country) } : {}),
                search_lang: searchLang
            }
        });

        const results = response.data?.web?.results || [];
        return results
            .map((item) => ({
                title: (item.title || '').trim(),
                website: cleanWebsite(item.url || item.url_display || ''),
                snippet: (item.description || item.snippet || '').trim()
            }))
            .filter((item) => item.title && item.website);
    } catch (error) {
        console.error(
            '[Brave Search] Error:',
            error.response?.status,
            JSON.stringify(error.response?.data || error.message, null, 2)
        );
        return [];
    }
};