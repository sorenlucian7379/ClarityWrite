import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { ToneOption } from '../src/types.ts';

export const VALID_TONES: ToneOption[] = [
  'General',
  'Professional / Email',
  'Academic',
  'Casual',
];

export function normalizeTone(rawTone: unknown): ToneOption {
  return typeof rawTone === 'string' && VALID_TONES.includes(rawTone as ToneOption)
    ? (rawTone as ToneOption)
    : 'General';
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function safeParseModelJson<T>(rawText: string | undefined): T {
  let cleaned = (rawText ?? '').trim();
  if (!cleaned) {
    throw new Error('Empty response from Gemini model.');
  }

  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error('Model returned invalid JSON structure.');
  }
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isAuthError =
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('not configured');
      if (isAuthError || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
    }
  }
  throw lastError;
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (
    raw.includes('API_KEY_INVALID') ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('not configured')
  ) {
    return {
      status: 403,
      message:
        'Gemini API key is missing or invalid. Please configure GEMINI_API_KEY in your environment variables.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit reached while checking your text. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: 'Something went wrong while analyzing your text. Please try again.',
  };
}

export async function runCheckWithGemini(text: string, tone: ToneOption) {
  const ai = getGeminiClient();

  const parsed = await withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: [
        `Target Tone & Audience: ${tone}`,
        `Analyze the following text carefully:\n"""\n${text}\n"""`,
      ].join('\n\n'),
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: `You are an expert copyeditor and writing assistant. Analyze the user's text for spelling mistakes, grammar errors, punctuation errors, and clarity/style improvements appropriate for the requested Target Tone & Audience (${tone}).

Rules:
1. Return ONLY genuine, accurate issues. If the text has no errors, return an empty issues array and a high writingScore (95-100).
2. Every issue's "original" field MUST be an exact, character-for-character substring present in the input text that will be directly replaced by an item from "replacements" (preserve exact casing and punctuation; e.g., if replacing "your" with "you're", "original" must be "your", not "doing").
3. Set "occurrenceIndex" to the 0-based index of which occurrence of "original" in the text has the error (0 for the first occurrence, 1 for the second, etc.).
4. Provide 1 to 3 crisp, natural replacement strings in "replacements" (ordered best first) that cleanly substitute for "original" while matching the "${tone}" tone.
5. Categorize each issue strictly as one of: "Spelling", "Grammar", "Punctuation", or "Clarity / Style".
6. Keep "explanation" concise (under 20 words), friendly, and immediately clear to a non-linguist.
7. Never produce overlapping spans across issues.
8. Provide an overall "writingScore" (0-100) and a 1-sentence "summary".`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  replacements: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  category: {
                    type: Type.STRING,
                    enum: ['Spelling', 'Grammar', 'Punctuation', 'Clarity / Style'],
                  },
                  explanation: { type: Type.STRING },
                  occurrenceIndex: { type: Type.INTEGER },
                },
                required: ['original', 'replacements', 'category', 'explanation', 'occurrenceIndex'],
              },
            },
            summary: { type: Type.STRING },
            writingScore: { type: Type.INTEGER },
          },
          required: ['issues', 'summary', 'writingScore'],
        },
      },
    });

    return safeParseModelJson<{
      issues?: unknown[];
      summary?: string;
      writingScore?: number;
    }>(response.text);
  });

  return {
    issues: Array.isArray(parsed.issues) ? parsed.issues : [],
    summary: typeof parsed.summary === 'string' ? parsed.summary : 'Review complete.',
    writingScore:
      typeof parsed.writingScore === 'number'
        ? Math.max(0, Math.min(100, Math.round(parsed.writingScore)))
        : 100,
  };
}

export async function runPolishWithGemini(text: string, tone: ToneOption) {
  const ai = getGeminiClient();

  const parsed = await withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: [
        `Target Tone & Audience: ${tone}`,
        `Polish the following text:\n"""\n${text}\n"""`,
      ].join('\n\n'),
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: `You are a senior editor. Rewrite and polish the user's text so it is grammatically flawless, properly punctuated, clear, and naturally aligned with the "${tone}" tone.

Rules:
1. Preserve the user's core meaning, facts, names, and paragraph structure.
2. Do not add fabricated details or unnecessary fluff.
3. Return "polishedText" containing the full improved text, and "summaryOfChanges" containing 3 to 5 brief, specific bullet points describing the improvements made.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            polishedText: { type: Type.STRING },
            summaryOfChanges: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['polishedText', 'summaryOfChanges'],
        },
      },
    });

    return safeParseModelJson<{
      polishedText?: string;
      summaryOfChanges?: string[];
    }>(response.text);
  });

  return {
    polishedText: typeof parsed.polishedText === 'string' ? parsed.polishedText : text,
    summaryOfChanges: Array.isArray(parsed.summaryOfChanges) ? parsed.summaryOfChanges : [],
    toneApplied: tone,
  };
}
