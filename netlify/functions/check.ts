import {
  formatGeminiError,
  normalizeTone,
  runCheckWithGemini,
} from '../../lib/geminiProofread.ts';

export default async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = (await req.json()) as { text?: unknown; tone?: unknown };
    const text = typeof body?.text === 'string' ? body.text : '';
    const tone = normalizeTone(body?.tone);

    if (!text.trim()) {
      return new Response(
        JSON.stringify({ error: 'Please enter some text before running a grammar check.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (text.length > 25000) {
      return new Response(
        JSON.stringify({ error: 'Text exceeds the 25,000-character limit per check.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const result = await runCheckWithGemini(text, tone);
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Error in Netlify function /api/check:', err);
    const { status, message } = formatGeminiError(err);
    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
