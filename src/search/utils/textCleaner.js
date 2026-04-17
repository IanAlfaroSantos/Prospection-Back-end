import * as cheerio from 'cheerio';

const BLOCK_TAGS = 'script, style, noscript, svg, canvas, iframe, footer';

export const normalizeWhitespace = (value = '') => String(value || '').replace(/\s+/g, ' ').trim();

export const extractVisibleText = (html = '') => {
  const $ = cheerio.load(html);
  $(BLOCK_TAGS).remove();

  const candidates = [];
  const selectors = [
    'main',
    'article',
    '[role="main"]',
    '.content',
    '.main-content',
    '.page-content',
    'body'
  ];

  for (const selector of selectors) {
    const node = $(selector).first();
    if (!node.length) continue;
    const text = normalizeWhitespace(node.text());
    if (text.length >= 200) {
      candidates.push(text);
      break;
    }
  }

  const title = normalizeWhitespace($('title').first().text());
  const metaDescription = normalizeWhitespace(
    $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || ''
  );

  const bodyText = candidates[0] || normalizeWhitespace($('body').text());
  const merged = [title, metaDescription, bodyText].filter(Boolean).join('\n\n');
  return merged.slice(0, 14000);
};
