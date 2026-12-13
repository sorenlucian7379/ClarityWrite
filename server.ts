import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { ToneOption } from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const portFlagIndex = process.argv.findIndex((arg) => arg === '--port' || arg === '-p');
  if (portFlagIndex !== -1 && process.argv[portFlagIndex + 1]) {
    const parsed = Number(process.argv[portFlagIndex + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const portEq = process.argv.find((arg) => arg.startsWith('--port='));
  if (portEq) {
    const parsed = Number(portEq.split('=')[1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  if (process.env.NODE_ENV !== 'production') {
    return 3000;
  }
  return Number(process.env.PORT) || 3000;
}

const PORT = resolvePort();
const VALID_TONES: ToneOption[] = ['General', 'Professional / Email', 'Academic', 'Casual'];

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

  // Strip optional markdown code fences if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Fallback: extract outermost JSON object if stray text surrounds it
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

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('not configured')) {
    return {
      status: 403,
      message: 'Unable to authenticate with the Gemini API. Please verify GEMINI_API_KEY in Settings > Secrets.',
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const resolveBaseUrl = (req: Request) => {
    const envUrl = process.env.APP_URL?.trim();
    if (envUrl && envUrl !== 'MY_APP_URL') {
      return envUrl.replace(/\/+$/, '');
    }
    const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol;
    const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host');
    return host ? `${proto}://${host}` : 'https://yourdomain.com';
  };

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    res.type('text/plain');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
        '',
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const entries = [
      { path: '/', changefreq: 'weekly', priority: '1.0' },
      { path: '/#about', changefreq: 'monthly', priority: '0.7' },
      { path: '/#contact', changefreq: 'monthly', priority: '0.7' },
      { path: '/#privacy', changefreq: 'monthly', priority: '0.5' },
      { path: '/#terms', changefreq: 'monthly', priority: '0.5' },
      { path: '/#disclaimer', changefreq: 'monthly', priority: '0.5' },
    ];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries.map(
        (entry) =>
          `  <url>\n    <loc>${baseUrl}${entry.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
      ),
      '</urlset>',
    ].join('\n');

    res.type('application/xml');
    res.send(xml);
  });

  app.post('/api/check', async (req, res) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text : '';
      const rawTone = req.body?.tone;
      const tone: ToneOption = VALID_TONES.includes(rawTone) ? rawTone : 'General';

      if (!text.trim()) {
        res.status(400).json({ error: 'Please enter some text before running a grammar check.' });
        return;
      }

      if (text.length > 25000) {
        res.status(400).json({ error: 'Text exceeds the 25,000-character limit per check.' });
        return;
      }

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

      res.json({
        issues: Array.isArray(parsed.issues) ? parsed.issues : [],
        summary: typeof parsed.summary === 'string' ? parsed.summary : 'Review complete.',
        writingScore:
          typeof parsed.writingScore === 'number'
            ? Math.max(0, Math.min(100, Math.round(parsed.writingScore)))
            : 100,
      });
    } catch (err) {
      console.error('Error in /api/check:', err);
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/polish', async (req, res) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text : '';
      const rawTone = req.body?.tone;
      const tone: ToneOption = VALID_TONES.includes(rawTone) ? rawTone : 'General';

      if (!text.trim()) {
        res.status(400).json({ error: 'Please enter some text before polishing.' });
        return;
      }

      if (text.length > 25000) {
        res.status(400).json({ error: 'Text exceeds the 25,000-character limit.' });
        return;
      }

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

      res.json({
        polishedText: typeof parsed.polishedText === 'string' ? parsed.polishedText : text,
        summaryOfChanges: Array.isArray(parsed.summaryOfChanges) ? parsed.summaryOfChanges : [],
        toneApplied: tone,
      });
    } catch (err) {
      console.error('Error in /api/polish:', err);
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Ensure unmatched /api routes always return JSON instead of HTML
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Ensure Express middleware errors (e.g., malformed JSON body) return JSON instead of HTML
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api/')) {
      const message = err instanceof Error ? err.message : 'Invalid request payload.';
      res.status(400).json({ error: message });
      return;
    }
    next(err);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ClarityWrite server listening on http://localhost:${PORT}`);
  });
}

startServer();
