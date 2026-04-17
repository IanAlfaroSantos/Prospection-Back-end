import axios from 'axios';
import { extractVisibleText } from '../utils/textCleaner.js';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0 Safari/537.36';

const EXTRA_PATHS = [
  '',
  '/contacto',
  '/contact',
  '/nosotros',
  '/about',
  '/servicios',
  '/services',
  '/quienes-somos'
];

const buildCandidateUrls = (inputUrl) => {
  try {
    const parsed = new URL(inputUrl);
    const origin = parsed.origin.replace(/\/$/, '');
    return EXTRA_PATHS.map((path) => `${origin}${path}`);
  } catch {
    return [inputUrl];
  }
};

const fetchSinglePage = async (url) => {
  const response = await axios.get(url, {
    timeout: 12000,
    maxRedirects: 5,
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache'
    },
    validateStatus: (status) => status >= 200 && status < 400
  });

  const finalUrl = response.request?.res?.responseUrl || url;
  const html = typeof response.data === 'string' ? response.data : '';
  const text = extractVisibleText(html);

  return {
    finalUrl,
    html,
    text
  };
};

export const fetchPageContent = async (url) => {
  const candidates = buildCandidateUrls(url);
  const visited = new Set();

  let combinedText = '';
  let primaryHtml = '';
  let primaryFinalUrl = url;

  for (const candidateUrl of candidates) {
    if (visited.has(candidateUrl)) continue;
    visited.add(candidateUrl);

    try {
      const result = await fetchSinglePage(candidateUrl);
      const cleanedText = (result.text || '').trim();

      if (!primaryHtml && result.html) {
        primaryHtml = result.html;
        primaryFinalUrl = result.finalUrl || candidateUrl;
      }

      if (!cleanedText) continue;

      combinedText += `\n\n[PAGE ${result.finalUrl || candidateUrl}]\n${cleanedText}`;
    } catch (error) {
      continue;
    }
  }

  return {
    finalUrl: primaryFinalUrl,
    html: primaryHtml,
    text: combinedText.trim()
  };
};