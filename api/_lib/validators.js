const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);
const VALID_PRIORITIES = new Set(['high', 'medium', 'low']);
const VALID_ACTIVITIES = new Set([
  'summary',
  'formulas',
  'flashcards',
  'quiz',
  'final_revision',
]);

export function validateStudyPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('AI returned an invalid study object.');
  }

  const documentStatus = ['readable', 'partially_readable', 'unreadable'].includes(
    raw.documentStatus
  )
    ? raw.documentStatus
    : 'readable';

  if (documentStatus === 'unreadable') {
    return {
      title: String(raw.title || 'Unreadable Study Material').trim(),
      subject: String(raw.subject || 'General').trim(),
      documentStatus: 'unreadable',
      unreadableReason: String(
        raw.unreadableReason ||
          'The uploaded file appears blank, blurry, or lacks readable study text.'
      ).trim(),
      smartNotes: {
        chapterSummary: '',
        topics: [],
        importantConcepts: [],
        potentialExamQuestions: [],
      },
      flashcards: [],
      quiz: [],
    };
  }

  const rawNotes = raw.smartNotes || {};
  const topics = Array.isArray(rawNotes.topics)
    ? rawNotes.topics
        .filter((t) => t && typeof t.name === 'string' && t.name.trim())
        .map((t, idx) => ({
          id: String(t.id || `topic-${idx + 1}`),
          name: t.name.trim(),
          summary: String(t.summary || '').trim(),
          explanation: String(t.explanation || '').trim(),
          keyPoints: Array.isArray(t.keyPoints)
            ? t.keyPoints.map((k) => String(k).trim()).filter(Boolean)
            : [],
          formulas: Array.isArray(t.formulas)
            ? t.formulas.map((f) => String(f).trim()).filter(Boolean)
            : [],
          definitions: Array.isArray(t.definitions)
            ? t.definitions
                .filter((d) => d && d.term && d.definition)
                .map((d) => ({
                  term: String(d.term).trim(),
                  definition: String(d.definition).trim(),
                }))
            : [],
          sourceRef: String(t.sourceRef || 'Source material').trim(),
        }))
    : [];

  const importantConcepts = Array.isArray(rawNotes.importantConcepts)
    ? rawNotes.importantConcepts
        .filter((c) => c && c.concept && c.detail)
        .map((c) => ({
          concept: String(c.concept).trim(),
          detail: String(c.detail).trim(),
          sourceRef: String(c.sourceRef || 'Source material').trim(),
        }))
    : [];

  const potentialExamQuestions = Array.isArray(rawNotes.potentialExamQuestions)
    ? rawNotes.potentialExamQuestions
        .filter((q) => q && q.question)
        .map((q) => ({
          question: String(q.question).trim(),
          hint: String(q.hint || '').trim(),
          topic: String(q.topic || topics[0]?.name || 'General').trim(),
          isInferredRecommendation: true,
        }))
    : [];

  const flashcards = Array.isArray(raw.flashcards)
    ? raw.flashcards
        .filter((f) => f && f.question && f.answer)
        .map((f, idx) => ({
          id: String(f.id || `fc-${idx + 1}`),
          topic: String(f.topic || topics[0]?.name || 'General').trim(),
          difficulty: VALID_DIFFICULTIES.has(f.difficulty) ? f.difficulty : 'medium',
          question: String(f.question).trim(),
          answer: String(f.answer).trim(),
          sourceRef: String(f.sourceRef || 'Source material').trim(),
        }))
    : [];

  const quiz = Array.isArray(raw.quiz)
    ? raw.quiz
        .filter((q) => {
          if (!q || !q.question || !Array.isArray(q.options) || q.options.length !== 4) {
            return false;
          }
          const cleanOpts = q.options.map((o) => String(o || '').trim()).filter(Boolean);
          if (cleanOpts.length !== 4) return false;
          const idx = Number(q.correctIndex);
          return Number.isInteger(idx) && idx >= 0 && idx <= 3;
        })
        .map((q, idx) => {
          const opts = q.options.map((o) => String(o).trim());
          const origCorrect = Number(q.correctIndex);
          // Deterministically/evenly rotate options based on question index + random so correct answer isn't always Option A
          const indices = [0, 1, 2, 3];
          for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
          }
          const shuffledOptions = indices.map((i) => opts[i]);
          const newCorrectIndex = indices.indexOf(origCorrect);

          return {
            id: String(q.id || `q-${idx + 1}`),
            topic: String(q.topic || topics[0]?.name || 'General').trim(),
            difficulty: VALID_DIFFICULTIES.has(q.difficulty) ? q.difficulty : 'medium',
            question: String(q.question).trim(),
            options: shuffledOptions,
            correctIndex: newCorrectIndex,
            explanation: String(q.explanation || 'Review the topic summary for details.').trim(),
          };
        })
    : [];

  if (!rawNotes.chapterSummary && topics.length === 0) {
    throw new Error('Generated study notes were empty. Please try with clearer study material.');
  }

  return {
    title: String(raw.title || 'Untitled Study Session').trim(),
    subject: String(raw.subject || 'General').trim(),
    documentStatus,
    unreadableReason: raw.unreadableReason ? String(raw.unreadableReason).trim() : '',
    smartNotes: {
      chapterSummary: String(rawNotes.chapterSummary || '').trim(),
      topics,
      importantConcepts,
      potentialExamQuestions,
    },
    flashcards,
    quiz,
  };
}

export function normalizeRescuePlan(rawPlan, totalMinutes) {
  const cap = Math.max(10, Math.min(1440, Math.round(Number(totalMinutes) || 60)));
  const rawTasks = Array.isArray(rawPlan?.tasks) ? rawPlan.tasks : [];

  let tasks = rawTasks
    .filter((t) => t && t.topic && Number(t.durationMinutes) > 0)
    .map((t, idx) => ({
      id: String(t.id || `task-${idx + 1}`),
      topic: String(t.topic).trim(),
      activityType: VALID_ACTIVITIES.has(t.activityType) ? t.activityType : 'summary',
      title: String(t.title || `Revise ${t.topic}`).trim(),
      durationMinutes: Math.max(1, Math.round(Number(t.durationMinutes))),
      priority: VALID_PRIORITIES.has(t.priority) ? t.priority : 'medium',
      reason: String(t.reason || 'Key exam topic from your study material.').trim(),
      completed: false,
    }));

  if (tasks.length === 0) {
    throw new Error('Could not generate valid revision tasks.');
  }

  // Enforce strict invariant: sum(durationMinutes) <= cap
  let totalAllocated = tasks.reduce((sum, t) => sum + t.durationMinutes, 0);
  if (totalAllocated > cap) {
    const scale = cap / totalAllocated;
    tasks = tasks.map((t) => ({
      ...t,
      durationMinutes: Math.max(1, Math.floor(t.durationMinutes * scale)),
    }));
    totalAllocated = tasks.reduce((sum, t) => sum + t.durationMinutes, 0);

    // If still over due to Math.max(1, ...), trim lowest-priority tasks from the end
    while (totalAllocated > cap && tasks.length > 1) {
      const removed = tasks.pop();
      totalAllocated -= removed.durationMinutes;
    }
    if (totalAllocated > cap && tasks.length === 1) {
      tasks[0].durationMinutes = cap;
      totalAllocated = cap;
    }
  }

  return {
    totalAvailableMinutes: cap,
    totalAllocatedMinutes: totalAllocated,
    strategySummary: String(
      rawPlan?.strategySummary ||
        `Focused ${cap}-minute revision schedule prioritized by topic importance and performance.`
    ).trim(),
    isPersonalized: Boolean(rawPlan?.isPersonalized),
    tasks,
  };
}
