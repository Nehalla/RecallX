import { getGeminiClient, getGeminiModel, generateWithRetry, extractGeminiError } from './_lib/gemini.js';
import {
  SUPPORTED_LANGUAGES,
  translateWithSarvam,
  synthesizeSpeechWithSarvam,
} from './_lib/sarvam.js';

const WORD_TARGETS = {
  1: 130,
  3: 380,
  5: 620,
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let englishTranscript = '';
  let finalTranscript = '';

  try {
    const { language, durationMinutes, title, smartNotes } = req.body || {};

    if (!SUPPORTED_LANGUAGES[language]) {
      return res.status(400).json({
        error: 'Unsupported language. Choose English (en-IN), Hindi (hi-IN), or Odia (od-IN).',
      });
    }

    const duration = [1, 3, 5].includes(Number(durationMinutes)) ? Number(durationMinutes) : 3;
    const targetWords = WORD_TARGETS[duration];

    if (!smartNotes || !smartNotes.chapterSummary) {
      return res.status(400).json({
        error: 'Smart Notes are required before generating an audio summary.',
      });
    }

    const topicsText = (smartNotes.topics || [])
      .slice(0, 8)
      .map(
        (t) =>
          `Topic: ${t.name}\nSummary: ${t.summary}\nKey Points: ${(t.keyPoints || []).slice(0, 4).join('; ')}`
      )
      .join('\n\n');

    const ai = getGeminiClient();
    const narrationPrompt = `Create a clear, engaging, spoken educational revision script in plain English for a student revising "${title || 'this chapter'}".
Target length: approximately ${targetWords} words (for an ~${duration}-minute audio summary).
Style:
- Conversational, warm, and easy to follow when heard aloud.
- No markdown, no bullet symbols, no asterisks, no stage directions.
- Write out formulas or symbols naturally in words so text-to-speech reads them smoothly.
- Cover the big picture first, then key concepts, definitions, and exam tips.

Source Notes:
Summary: ${smartNotes.chapterSummary}

${topicsText}`;

    const geminiResp = await generateWithRetry(ai, {
      model: getGeminiModel(),
      contents: narrationPrompt,
      config: {
        temperature: 0.35,
      },
    });

    englishTranscript = (geminiResp.text || '').replace(/[*#`]/g, '').trim();
    if (!englishTranscript) {
      return res.status(502).json({ error: 'Failed to generate narration script.' });
    }

    // Step 2: Translate if Hindi or Odia
    finalTranscript =
      language === 'en-IN'
        ? englishTranscript
        : await translateWithSarvam(englishTranscript, language);

    // Step 3: Synthesize speech with Sarvam Bulbul v3
    const audio = await synthesizeSpeechWithSarvam(finalTranscript, language);

    return res.status(200).json({
      language,
      durationTargetMinutes: duration,
      englishTranscript,
      transcript: finalTranscript,
      audioBase64: audio.audioBase64,
      mimeType: audio.mimeType,
      fileExtension: audio.fileExtension,
      chunkCount: audio.chunkCount,
    });
  } catch (err) {
    const isGeminiErr = !englishTranscript;
    if (isGeminiErr) {
      const mapped = extractGeminiError(err);
      return res.status(mapped.statusCode).json({ error: mapped.message });
    }

    // Sarvam failed after transcript was generated — return transcript honestly so user can retry
    return res.status(err?.statusCode || 502).json({
      error: err?.message || 'Sarvam AI audio generation failed.',
      transcript: finalTranscript || englishTranscript,
      englishTranscript,
    });
  }
}
