import { Type } from '@google/genai';
import { getGeminiClient, getGeminiModel, generateWithRetry, extractGeminiError, safeJsonParse } from './_lib/gemini.js';
import { normalizeRescuePlan } from './_lib/validators.js';

const RESCUE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    strategySummary: { type: Type.STRING },
    tasks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          topic: { type: Type.STRING },
          activityType: {
            type: Type.STRING,
            description: 'One of: summary, formulas, flashcards, quiz, final_revision',
          },
          title: { type: Type.STRING },
          durationMinutes: { type: Type.INTEGER },
          priority: { type: Type.STRING, description: 'high, medium, or low' },
          reason: { type: Type.STRING },
        },
        required: ['topic', 'activityType', 'title', 'durationMinutes', 'priority', 'reason'],
      },
    },
  },
  required: ['strategySummary', 'tasks'],
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { totalMinutes, title, topics, chapterSummary, performanceSummary } = req.body || {};

    const minutes = Math.round(Number(totalMinutes));
    if (!Number.isFinite(minutes) || minutes < 10 || minutes > 1440) {
      return res.status(400).json({
        error: 'Available time must be between 10 and 1440 minutes.',
      });
    }

    if (!Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({
        error: 'Study topics are required to build an Exam Rescue plan.',
      });
    }

    const hasPerf = Boolean(performanceSummary?.hasPerformanceData);
    const prompt = `Create a time-boxed Exam Rescue revision schedule for a student preparing for "${title || 'Exam'}".
Total available time: ${minutes} minutes. IMPORTANT: The sum of all task durationMinutes MUST be <= ${minutes}.

Chapter Summary:
${String(chapterSummary || '').slice(0, 1200)}

Topics:
${topics.map((t) => `- ${t.name}: ${t.summary || ''}`).join('\n')}

Student Performance Data:
${
  hasPerf
    ? JSON.stringify({
        overallAccuracy: performanceSummary.overallAccuracy,
        weakTopics: performanceSummary.weakTopics,
        strongTopics: performanceSummary.strongTopics,
        missedFlashcardTopics: performanceSummary.missedFlashcardTopics,
      })
    : 'No quiz or flashcard performance data yet. Prioritize foundational and high-yield topics from the source material.'
}

Include a balanced mix of activityType values ("summary", "formulas", "flashcards", "quiz", "final_revision") tailored to the available ${minutes} minutes, prioritizing weak or high-yield topics first.`;

    const ai = getGeminiClient();
    const response = await generateWithRetry(ai, {
      model: getGeminiModel(),
      contents: prompt,
      config: {
        systemInstruction:
          'You are RecallX Exam Rescue Planner. Return a realistic, strictly time-bounded revision plan where total durationMinutes never exceeds the student available time.',
        responseMimeType: 'application/json',
        responseJsonSchema: RESCUE_SCHEMA,
        temperature: 0.25,
      },
    });

    const parsed = safeJsonParse(response.text);
    const normalized = normalizeRescuePlan(
      { ...parsed, isPersonalized: hasPerf },
      minutes
    );

    return res.status(200).json(normalized);
  } catch (err) {
    const mapped = extractGeminiError(err);
    return res.status(mapped.statusCode).json({ error: mapped.message });
  }
}
