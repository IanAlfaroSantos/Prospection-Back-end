import { Company, Contact } from '../companies/Company.model.js';
import { searchBrave } from './services/brave.service.js';
import { fetchPageContent } from './services/html.service.js';
import { analyzeCompanyCandidate } from './services/gemini.service.js';
import { validateGeminiCompany } from './services/validation.service.js';
import { dedupeCandidatesByDomain, getCanonicalWebsite } from './utils/deduplicator.js';

const buildQueries = (country, category, subcategory = '') => {
  const base = [category, subcategory, country].filter(Boolean).join(' ').trim();
  return [
    `${base} sitio oficial`,
    `${base} contacto empresa`,
    `${base} dirección teléfono`,
    `${category} empresa ${country}`,
    `${base} servicios empresa`
  ];
};

export const automatedSearch = async (country, category, subcategory = '', maxResults = 10) => {
  const target = Math.max(Number(maxResults) || 10, 1);
  const queries = buildQueries(country, category, subcategory);
  const rawCandidates = [];

  for (const query of queries) {
    try {
      const found = await searchBrave(query, { count: 10, country, searchLang: 'es' });
      rawCandidates.push(...found);
      console.log(`[Prospection] Brave query="${query}" candidates=${found.length}`);
    } catch (error) {
      console.error(`[Prospection] Brave query failed: ${query}`, error.message);
    }
  }

  const candidates = dedupeCandidatesByDomain(rawCandidates).slice(0, Math.max(target * 4, 12));
  console.log(`[Prospection] Unique candidates after dedupe=${candidates.length}`);

  const saved = [];
  for (const candidate of candidates) {
    try {
      const page = await fetchPageContent(candidate.url);
      if (!page?.text || page.text.length < 250) {
        console.log(`[Prospection] Skipped low-text candidate ${candidate.url}`);
        continue;
      }

      const geminiResult = await analyzeCompanyCandidate({
        country,
        category,
        subcategory,
        url: page.finalUrl || candidate.url,
        title: candidate.title,
        snippet: candidate.snippet || '',
        visibleText: page.text
      });

      const valid = validateGeminiCompany(geminiResult);
      if (!valid) {
        console.log(`[Prospection] Rejected by Gemini ${candidate.url}`);
        continue;
      }

      const payload = {
        name: valid.name,
        website: valid.website || getCanonicalWebsite(page.finalUrl || candidate.url),
        sector: category,
        category,
        subcategory: subcategory || '',
        country,
        fullAddress: valid.fullAddress || '',
        address: valid.fullAddress || '',
        phone: valid.phone || '',
        whatsapp: valid.whatsapp || '',
        extension: valid.extension || '',
        email: valid.email || '',
        source: page.finalUrl || candidate.url,
        lastUpdated: new Date(),
        contactName: undefined,
        contactRole: undefined,
        landline: undefined,
        mobile: undefined
      };

      let company;
      try {
        company = await Company.findOneAndUpdate(
          {
            $or: [
              ...(payload.website ? [{ website: payload.website }] : []),
              { name: payload.name, country: payload.country }
            ]
          },
          { $set: payload },
          { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
        );
      } catch (error) {
        if (error?.code !== 11000) throw error;
        company = await Company.findOne({
          $or: [
            ...(payload.website ? [{ website: payload.website }] : []),
            { name: payload.name, country: payload.country }
          ]
        });
      }

      if (company && payload.email) {
        try {
          await Contact.findOneAndUpdate(
            {
              company: company._id,
              email: payload.email.toLowerCase().trim()
            },
            {
              $setOnInsert: {
                company: company._id,
                email: payload.email.toLowerCase().trim(),
                phone: payload.phone || '',
                whatsapp: payload.whatsapp || '',
                extension: payload.extension || '',
                role: '',
                isIT: false
              }
            },
            {
              upsert: true,
              returnDocument: 'after'
            }
          );
        } catch (error) {
          if (error?.code !== 11000) {
            console.error(`[Prospection] Contact upsert failed for ${payload.email}:`, error.message);
          }
        }
      }

      if (company) saved.push(company);
      if (saved.length >= target) break;
    } catch (error) {
      console.error(`[Prospection] Candidate failed ${candidate.url}:`, error.message);
    }
  }

  return saved;
};