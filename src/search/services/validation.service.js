import { getCanonicalWebsite } from '../utils/deduplicator.js';

const clean = (value = '') => String(value || '').trim();

export const validateGeminiCompany = (data) => {
  if (!data || typeof data !== 'object') return null;

  const normalized = {
    isRealCompany: data.isRealCompany === true,
    confidence: Number(data.confidence || 0),
    name: clean(data.name),
    website: clean(data.website),
    fullAddress: clean(data.fullAddress),
    phone: clean(data.phone),
    whatsapp: clean(data.whatsapp),
    extension: clean(data.extension),
    email: clean(data.email).toLowerCase(),
    reason: clean(data.reason),
    isEcommerce: data.isEcommerce === true,
    isDirectory: data.isDirectory === true,
    isListicle: data.isListicle === true
  };

  if (!normalized.isRealCompany) return null;
  if (normalized.confidence < 0.75) return null;
  if (!normalized.name || normalized.name.length < 2) return null;
  if (!normalized.website) return null;
  if (normalized.isEcommerce || normalized.isDirectory || normalized.isListicle) return null;

  const canonicalWebsite = getCanonicalWebsite(normalized.website);
  if (!canonicalWebsite) return null;
  normalized.website = canonicalWebsite;

  return normalized;
};
