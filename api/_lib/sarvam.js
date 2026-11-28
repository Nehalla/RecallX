const SARVAM_BASE_URL = 'https://api.sarvam.ai';

export const SUPPORTED_LANGUAGES = {
  'en-IN': { code: 'en-IN', name: 'English', nativeName: 'English' },
  'hi-IN': { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी' },
  'od-IN': { code: 'od-IN', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
};

export function getSarvamApiKey() {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error('SARVAM_API_KEY is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }
  return apiKey;
}

/**
 * Splits text into chunks <= maxChars at sentence boundaries (supports English, Devanagari danda, Odia danda).
 */
export function chunkTextAtSentenceBoundaries(text, maxChars) {
  const normalized = (text || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= maxChars) return [normalized];

  const sentences = normalized.split(/(?<=[.!?।॥])\s+/);
  const chunks = [];
  let current = '';

  for (const sentence of sentences) {
    if (sentence.length > maxChars) {
      // Fallback split on commas or spaces if a single sentence exceeds maxChars
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      const words = sentence.split(' ');
      let part = '';
      for (const word of words) {
        if ((part ? part.length + 1 : 0) + word.length > maxChars) {
          if (part) chunks.push(part.trim());
          part = word;
        } else {
          part = part ? `${part} ${word}` : word;
        }
      }
      if (part) chunks.push(part.trim());
      continue;
    }

    if ((current ? current.length + 1 : 0) + sentence.length > maxChars) {
      if (current) chunks.push(current.trim());
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}

async function sarvamFetch(path, payload) {
  const apiKey = getSarvamApiKey();
  const response = await fetch(`${SARVAM_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'api-subscription-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data?.error?.message || data?.message || data?.detail || `HTTP ${response.status}`;
    const err = new Error(`Sarvam AI error (${response.status}): ${detail}`);
    err.statusCode = response.status;
    throw err;
  }
  return data;
}

export async function translateWithSarvam(text, targetLanguageCode) {
  if (targetLanguageCode === 'en-IN') {
    return text;
  }
  if (!SUPPORTED_LANGUAGES[targetLanguageCode]) {
    throw new Error(`Unsupported target language: ${targetLanguageCode}`);
  }

  const chunks = chunkTextAtSentenceBoundaries(text, 1800);
  const translatedChunks = [];

  for (const chunk of chunks) {
    const result = await sarvamFetch('/translate', {
      input: chunk,
      source_language_code: 'en-IN',
      target_language_code: targetLanguageCode,
      model: 'sarvam-translate:v1',
    });
    if (!result?.translated_text) {
      throw new Error('Sarvam translation returned an empty response.');
    }
    translatedChunks.push(result.translated_text.trim());
  }

  return translatedChunks.join(' ');
}

export async function synthesizeSpeechWithSarvam(text, languageCode) {
  if (!SUPPORTED_LANGUAGES[languageCode]) {
    throw new Error(`Unsupported TTS language: ${languageCode}`);
  }

  const chunks = chunkTextAtSentenceBoundaries(text, 2200);
  if (chunks.length === 0) {
    throw new Error('Narration text is empty.');
  }

  const audioBuffers = [];
  for (const chunk of chunks) {
    const result = await sarvamFetch('/text-to-speech', {
      text: chunk,
      language_code: languageCode,
      model: 'bulbul:v3',
      speaker: 'shubh',
      pace: 1.0,
      speech_sample_rate: 22050,
      output_audio_codec: 'mp3',
    });

    const base64Audio = result?.audios?.[0];
    if (!base64Audio) {
      throw new Error('Sarvam TTS returned no audio payload.');
    }
    audioBuffers.push(Buffer.from(base64Audio, 'base64'));
  }

  const combined = Buffer.concat(audioBuffers);
  return {
    audioBase64: combined.toString('base64'),
    mimeType: 'audio/mpeg',
    fileExtension: 'mp3',
    chunkCount: chunks.length,
  };
}
