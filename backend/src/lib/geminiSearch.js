import { GoogleGenAI, Type } from '@google/genai';
import { ALLOWED_CONDITIONS } from './validate.js';

const GEMINI_MODEL = 'gemini-2.5-flash';

export const KNOWN_BRANCHES = [
  'All Branches',
  'Computer Science (CSE)',
  'Electronics (ECE)',
  'Mechanical (ME)',
  'Civil Engineering (CE)',
  'Chemical Engineering (CHE)',
  'Biotechnology (BT)',
];

const BRANCH_ALIASES = [
  { match: /\b(cse|computer science|cs|software|coding)\b/i, branch: 'Computer Science (CSE)' },
  { match: /\b(ece|electronics|communication|vlsi|embedded)\b/i, branch: 'Electronics (ECE)' },
  { match: /\b(me|mech|mechanical|thermodynamics|statics)\b/i, branch: 'Mechanical (ME)' },
  { match: /\b(ce|civil|structural|surveying)\b/i, branch: 'Civil Engineering (CE)' },
  { match: /\b(che|chemical|process)\b/i, branch: 'Chemical Engineering (CHE)' },
  { match: /\b(bt|biotech|biotechnology|biology|biochem)\b/i, branch: 'Biotechnology (BT)' },
];

const STOP_WORDS = new Set([
  'i', 'me', 'my', 'need', 'want', 'looking', 'for', 'a', 'an', 'the', 'any',
  'under', 'below', 'less', 'than', 'max', 'budget', 'rs', 'rupees', 'inr',
  'in', 'on', 'of', 'to', 'with', 'good', 'best', 'cheap', 'affordable',
  'item', 'items', 'stuff', 'used', 'second', 'hand', 'second-hand',
  'secondhand', 'pre-owned', 'show', 'give', 'get', 'find', 'student',
  'students', 'engineering', 'college', 'campus', 'semester', 'sem', 'please',
]);

function sanitizeKeywords(rawKeywords) {
  if (!Array.isArray(rawKeywords)) return [];
  const cleaned = [];
  for (const word of rawKeywords) {
    if (typeof word !== 'string') continue;
    const normalized = word
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9+\-.\s]/g, '')
      .trim()
      .slice(0, 30);
    if (normalized.length >= 2 && !STOP_WORDS.has(normalized)) {
      cleaned.push(normalized);
    }
    if (cleaned.length >= 5) break;
  }
  return Array.from(new Set(cleaned));
}

export function validateParsedSearchFilters(raw, categories) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const validCategoryIds = new Set(categories.map((c) => c.id));
  const categoryId =
    typeof raw.categoryId === 'string' && validCategoryIds.has(raw.categoryId)
      ? raw.categoryId
      : null;

  const priceType =
    raw.priceType === 'free' || raw.priceType === 'sale' || raw.priceType === 'all'
      ? raw.priceType
      : 'all';

  let maxPrice = null;
  if (raw.maxPrice !== null && raw.maxPrice !== undefined && raw.maxPrice !== '') {
    const num = Number(raw.maxPrice);
    if (Number.isFinite(num) && num >= 0 && num <= 100000) {
      maxPrice = Math.round(num);
    }
  }
  if (priceType === 'free') {
    maxPrice = 0;
  }

  const condition =
    typeof raw.condition === 'string' && ALLOWED_CONDITIONS.includes(raw.condition)
      ? raw.condition
      : null;

  let branch = null;
  if (typeof raw.branch === 'string' && KNOWN_BRANCHES.includes(raw.branch)) {
    branch = raw.branch === 'All Branches' ? null : raw.branch;
  }

  const keywords = sanitizeKeywords(raw.keywords);

  return {
    categoryId,
    priceType,
    maxPrice,
    condition,
    branch,
    keywords,
  };
}

export function fallbackParseQuery(query, categories) {
  const lower = query.toLowerCase();

  const priceType = /\bfree\b|zero cost|no cost/i.test(lower) ? 'free' : 'all';

  let maxPrice = priceType === 'free' ? 0 : null;
  const priceMatch = lower.match(
    /(?:under|below|max|within|<=?|less than)\s*(?:rs\.?|inr|₹)?\s*(\d{1,6})/i
  );
  if (priceMatch && priceType !== 'free') {
    const parsed = Number(priceMatch[1]);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 100000) {
      maxPrice = parsed;
    }
  }

  let branch = null;
  for (const entry of BRANCH_ALIASES) {
    if (entry.match.test(lower)) {
      branch = entry.branch;
      break;
    }
  }

  let condition = null;
  if (/\bnew\b/i.test(lower) && !/\blike new\b/i.test(lower)) condition = 'New';
  else if (/\blike new\b/i.test(lower)) condition = 'Like New';

  let categoryId = null;
  const categoryHints = [
    { id: 'cat-calculators', re: /\bcalculators?\b|casio|fx-/i },
    { id: 'cat-textbooks', re: /\btextbooks?\b|\bbooks?\b|grewal|karumanchi|beer/i },
    { id: 'cat-drawing', re: /\bdrafter\b|drawing|drafting|t-square|sheet tube/i },
    { id: 'cat-lab', re: /\blab coats?\b|\baprons?\b|\bgoggles?\b|lab gear/i },
    { id: 'cat-instruments', re: /\barduino\b|\bmultimeter\b|\bvernier\b|\bbreadboard\b|instrument/i },
    { id: 'cat-stationery', re: /\bcompass\b|\bgeometry\b|\bgraph\b|stationery/i },
    { id: 'cat-notes', re: /\bnotes?\b|\bpyq\b|\bgate\b|lab manual|study material/i },
  ];
  for (const hint of categoryHints) {
    if (hint.re.test(lower) && categories.some((c) => c.id === hint.id)) {
      categoryId = hint.id;
      break;
    }
  }

  const rawTokens = lower
    .replace(/₹|\brs\.?\b|\binr\b|\brupees?\b|[.,!?]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !/^\d+$/.test(w) && !STOP_WORDS.has(w));

  const keywords = sanitizeKeywords(rawTokens);

  return {
    categoryId,
    priceType,
    maxPrice,
    condition,
    branch,
    keywords,
  };
}

export async function analyzeSearchWithGemini(query, categories) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      mode: 'fallback',
      parsedFilters: fallbackParseQuery(query, categories),
      notice:
        'GEMINI_API_KEY is not configured — showing SQLite keyword & filter matches instead.',
    };
  }

  const categoryCatalog = categories
    .map((c) => `- ${c.id}: ${c.name} (${c.description})`)
    .join('\n');

  const prompt = `You are a search intent parser for CampusLoop, a college student resource exchange marketplace.
Convert the student's search query into structured JSON filters. Do NOT invent items, sellers, or prices.

Valid categoryId values:
${categoryCatalog}

Valid branch values:
${KNOWN_BRANCHES.filter((b) => b !== 'All Branches').join(', ')}

Valid condition values:
${ALLOWED_CONDITIONS.join(', ')}

Rules:
- Return ONLY a JSON object matching the schema.
- Set categoryId to one of the valid IDs above if the query clearly refers to that category, otherwise null.
- Set priceType to "free" only if the user explicitly asks for free/zero-cost items; "sale" if asking to buy paid items; otherwise "all".
- Set maxPrice to an integer (INR) if the user states a budget cap (e.g. "under ₹300" -> 300), otherwise null.
- Set branch to a valid branch above if mentioned (e.g. "Mechanical Engineering" -> "Mechanical (ME)", "CSE" -> "Computer Science (CSE)"), otherwise null.
- Set condition to a valid condition if requested, otherwise null.
- Set keywords to 0-4 short lowercase search terms from the query (omit filler words, branch words, price words, and generic words like "need", "under", "rupees", "second-hand").

Student query: ${JSON.stringify(query)}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.1,
        abortSignal: AbortSignal.timeout(8000),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            categoryId: { type: Type.STRING, nullable: true },
            priceType: {
              type: Type.STRING,
              enum: ['all', 'free', 'sale'],
            },
            maxPrice: { type: Type.INTEGER, nullable: true },
            condition: {
              type: Type.STRING,
              enum: ALLOWED_CONDITIONS,
              nullable: true,
            },
            branch: {
              type: Type.STRING,
              enum: KNOWN_BRANCHES.filter((b) => b !== 'All Branches'),
              nullable: true,
            },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['priceType', 'keywords'],
        },
      },
    });

    const rawText = response?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      throw new Error('Gemini returned empty structured text.');
    }

    const parsedJson = JSON.parse(rawText);
    const validated = validateParsedSearchFilters(parsedJson, categories);
    if (!validated) {
      throw new Error('Gemini output failed schema validation.');
    }

    return {
      mode: 'gemini',
      parsedFilters: validated,
      notice: null,
    };
  } catch (err) {
    console.warn(
      'Gemini smart search fallback:',
      err instanceof Error ? err.message : 'unknown error'
    );
    return {
      mode: 'fallback',
      parsedFilters: fallbackParseQuery(query, categories),
      notice:
        'AI search is temporarily unavailable — showing SQLite keyword & filter matches instead.',
    };
  }
}
