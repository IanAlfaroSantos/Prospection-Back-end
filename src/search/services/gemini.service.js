import axios from 'axios';

const extractJsonFromText = (text = '') => {
  if (!text || typeof text !== 'string') return null;

  const trimmed = text.trim();

  try {
    return JSON.parse(trimmed);
  } catch { }

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch { }
  }

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;

  try {
    return JSON.parse(trimmed.slice(start, end + 1));
  } catch {
    return null;
  }
};

export const analyzeCompanyCandidate = async ({
  country,
  category,
  subcategory,
  url,
  title,
  snippet,
  visibleText
}) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  if (!apiKey) throw new Error('Missing GEMINI_API_KEY');

  const prompt = `
Eres un clasificador y extractor de datos B2B extremadamente estricto.

OBJETIVO:
Determinar si la página web proporcionada corresponde a una EMPRESA REAL, ÚNICA y OFICIAL.

REGLAS ESTRICTAS DE RECHAZO:
Debes rechazar si la página es:
- un directorio
- un ranking o listado ("top empresas")
- un blog o artículo
- un marketplace
- ecommerce puro (sin identidad corporativa clara)
- una página que muestra múltiples empresas
- redes sociales
- agregadores
- páginas informativas o ambiguas

REGLAS ESTRICTAS DE ACEPTACIÓN:
Debes aceptar SOLO si hay evidencia clara de empresa real:
- sitio web oficial corporativo
- identidad de marca consistente
- dirección física concreta
- teléfono o WhatsApp corporativo
- correo corporativo
- páginas como "contacto", "nosotros", "servicios"

REGLAS DE EXTRACCIÓN:
- Extrae SOLO datos explícitamente visibles
- NO inventes información
- NO infieras datos faltantes
- Si un campo no está claro, déjalo vacío
- Normaliza teléfono y WhatsApp a formato internacional si es posible

REGLAS DE RESPUESTA:
- Responde SOLO con JSON válido
- NO agregues texto adicional
- NO uses markdown
- NO expliques nada fuera del JSON

FORMATO JSON OBLIGATORIO:
{
  "isRealCompany": boolean,
  "confidence": number,
  "name": "",
  "website": "",
  "fullAddress": "",
  "phone": "",
  "whatsapp": "",
  "extension": "",
  "email": "",
  "reason": "",
  "isEcommerce": false,
  "isDirectory": false,
  "isListicle": false
}

INPUT:
URL: ${url || ''}
TITLE: ${title || ''}
SNIPPET: ${snippet || ''}
COUNTRY: ${country || ''}
CATEGORY: ${category || ''}
SUBCATEGORY: ${subcategory || ''}

CONTENT:
${visibleText || ''}
`.trim();

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          topP: 0.8,
          topK: 20,
          maxOutputTokens: 1200,
          responseMimeType: 'application/json'
        }
      },
      {
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = extractJsonFromText(rawText);

    if (!parsed || typeof parsed !== 'object') return null;

    return {
      isRealCompany: Boolean(parsed.isRealCompany),
      confidence:
        typeof parsed.confidence === 'number'
          ? parsed.confidence
          : Number(parsed.confidence) || 0,
      name: typeof parsed.name === 'string' ? parsed.name.trim() : '',
      website: typeof parsed.website === 'string' ? parsed.website.trim() : '',
      fullAddress: typeof parsed.fullAddress === 'string' ? parsed.fullAddress.trim() : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone.trim() : '',
      whatsapp: typeof parsed.whatsapp === 'string' ? parsed.whatsapp.trim() : '',
      extension: typeof parsed.extension === 'string' ? parsed.extension.trim() : '',
      email: typeof parsed.email === 'string' ? parsed.email.trim() : '',
      reason: typeof parsed.reason === 'string' ? parsed.reason.trim() : '',
      isEcommerce: Boolean(parsed.isEcommerce),
      isDirectory: Boolean(parsed.isDirectory),
      isListicle: Boolean(parsed.isListicle)
    };
  } catch (error) {
    const message =
      error.response?.data?.error?.message || error.message || 'Unknown error';
    console.error(`[Prospection] Gemini analyze failed: ${message}`);
    return null;
  }
};