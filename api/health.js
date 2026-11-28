import { getGeminiModel } from './_lib/gemini.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  const sarvamConfigured = Boolean(process.env.SARVAM_API_KEY?.trim());

  return res.status(200).json({
    ok: true,
    status: 'healthy',
    service: 'RecallX API',
    providers: {
      gemini: {
        configured: geminiConfigured,
        model: getGeminiModel(),
      },
      sarvam: {
        configured: sarvamConfigured,
        ttsModel: 'bulbul:v3',
        translateModel: 'sarvam-translate:v1',
        languages: ['en-IN', 'hi-IN', 'od-IN'],
      },
    },
    timestamp: new Date().toISOString(),
  });
}
