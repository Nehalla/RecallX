import { GoogleGenAI } from '@google/genai';

const DEFAULT_MODEL = 'gemini-3.5-flash';
const FALLBACK_MODELS = [
  'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-3.7-flash',
];

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

export function getGeminiModel() {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

/**
 * Bounded retry + model fallback for transient 503/504 availability spikes.
 * Uses thinkingBudget: 0 for fast, low-latency structured JSON generation.
 */
export async function generateWithRetry(ai, params) {
  const customModel = process.env.GEMINI_MODEL?.trim();
  const candidates = customModel ? [customModel] : FALLBACK_MODELS;
  let lastErr;

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    try {
      return await ai.models.generateContent({
        ...params,
        model,
        config: {
          thinkingConfig: { thinkingBudget: 0 },
          ...(params.config || {}),
        },
      });
    } catch (err) {
      lastErr = err;
      const status = err?.status || err?.statusCode || 0;
      const msg = err?.message || '';
      const isTransientOrUnavailable =
        status === 503 ||
        status === 504 ||
        status === 404 ||
        /UNAVAILABLE|high demand|temporarily|not found/i.test(msg);

      if (!isTransientOrUnavailable || i === candidates.length - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  throw lastErr;
}

export function extractGeminiError(err) {
  let message = err?.message || 'Gemini API request failed.';
  const status = err?.status || err?.statusCode || 500;

  if (message.startsWith('{')) {
    try {
      const parsed = JSON.parse(message);
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
    } catch {
      // Keep original message
    }
  }

  if (status === 429 || /quota|rate limit|resource exhausted/i.test(message)) {
    return {
      statusCode: 429,
      message: 'Gemini API quota or rate limit reached. Please wait a moment and try again.',
    };
  }
  if (status === 401 || status === 403 || /api key|permission|unauthorized/i.test(message)) {
    return {
      statusCode: 401,
      message: 'Gemini API authentication failed. Please verify GEMINI_API_KEY in .env.',
    };
  }
  if (status === 503 || /high demand|unavailable/i.test(message)) {
    return {
      statusCode: 503,
      message: 'Gemini AI is temporarily busy due to high demand. Please try again in a moment.',
    };
  }
  return {
    statusCode: status >= 400 && status < 600 ? status : 500,
    message: message.length > 220 ? `${message.slice(0, 220)}...` : message,
  };
}

export function safeJsonParse(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Empty AI response.');
  }
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}
