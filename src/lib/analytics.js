/**
 * Deterministic scoring, weakness detection, and adaptive flashcard prioritization.
 * Never fabricates scores or progress when student interaction data is absent.
 */

export function calculateQuizScore(questions, answersById) {
  if (!Array.isArray(questions) || questions.length === 0) {
    return {
      correctCount: 0,
      totalQuestions: 0,
      percentage: 0,
      topicBreakdown: [],
      incorrectQuestionIds: [],
    };
  }

  let correctCount = 0;
  const topicMap = new Map();
  const incorrectQuestionIds = [];

  for (const q of questions) {
    const selected = answersById?.[q.id];
    const isCorrect = Number.isInteger(selected) && selected === q.correctIndex;
    if (isCorrect) {
      correctCount += 1;
    } else {
      incorrectQuestionIds.push(q.id);
    }

    const topicName = q.topic || 'General';
    const entry = topicMap.get(topicName) || { topic: topicName, correct: 0, total: 0 };
    entry.total += 1;
    if (isCorrect) entry.correct += 1;
    topicMap.set(topicName, entry);
  }

  const topicBreakdown = Array.from(topicMap.values()).map((t) => ({
    ...t,
    accuracy: Math.round((t.correct / t.total) * 100),
  }));

  return {
    correctCount,
    totalQuestions: questions.length,
    percentage: Math.round((correctCount / questions.length) * 100),
    topicBreakdown,
    incorrectQuestionIds,
  };
}

export function computeWeaknessAnalysis(session) {
  if (!session) {
    return {
      hasPerformanceData: false,
      overallAccuracy: null,
      quizAttemptsCount: 0,
      flashcardsReviewedCount: 0,
      topics: [],
      weakTopics: [],
      strongTopics: [],
      missedFlashcardTopics: [],
      frequentlyMissedCards: [],
    };
  }

  const quizAttempts = Array.isArray(session.quizAttempts) ? session.quizAttempts : [];
  const flashcardStats = session.flashcardStats || {};
  const flashcards = Array.isArray(session.flashcards) ? session.flashcards : [];

  const reviewedCardEntries = Object.values(flashcardStats).filter(
    (s) => (s?.knownCount || 0) + (s?.needsRevisionCount || 0) > 0
  );

  if (quizAttempts.length === 0 && reviewedCardEntries.length === 0) {
    return {
      hasPerformanceData: false,
      overallAccuracy: null,
      quizAttemptsCount: 0,
      flashcardsReviewedCount: 0,
      topics: [],
      weakTopics: [],
      strongTopics: [],
      missedFlashcardTopics: [],
      frequentlyMissedCards: [],
    };
  }

  const topicStats = new Map();
  const ensureTopic = (name) => {
    const key = name || 'General';
    if (!topicStats.has(key)) {
      topicStats.set(key, {
        topic: key,
        quizCorrect: 0,
        quizTotal: 0,
        flashcardKnown: 0,
        flashcardMissed: 0,
      });
    }
    return topicStats.get(key);
  };

  for (const attempt of quizAttempts) {
    for (const tb of attempt.topicBreakdown || []) {
      const entry = ensureTopic(tb.topic);
      entry.quizCorrect += tb.correct;
      entry.quizTotal += tb.total;
    }
  }

  const frequentlyMissedCards = [];
  for (const card of flashcards) {
    const stat = flashcardStats[card.id];
    if (!stat) continue;
    const entry = ensureTopic(card.topic);
    entry.flashcardKnown += stat.knownCount || 0;
    entry.flashcardMissed += stat.needsRevisionCount || 0;
    if ((stat.needsRevisionCount || 0) > 0 && stat.lastStatus === 'needs_revision') {
      frequentlyMissedCards.push({
        id: card.id,
        topic: card.topic,
        question: card.question,
        needsRevisionCount: stat.needsRevisionCount || 0,
      });
    }
  }

  frequentlyMissedCards.sort((a, b) => b.needsRevisionCount - a.needsRevisionCount);

  let totalWeightedScore = 0;
  let totalWeight = 0;

  const topics = Array.from(topicStats.values()).map((t) => {
    const quizAcc = t.quizTotal > 0 ? t.quizCorrect / t.quizTotal : null;
    const fcTotal = t.flashcardKnown + t.flashcardMissed;
    const fcAcc = fcTotal > 0 ? t.flashcardKnown / fcTotal : null;

    let combined = 0;
    let weight = 0;
    if (quizAcc !== null) {
      combined += quizAcc * 0.7;
      weight += 0.7;
    }
    if (fcAcc !== null) {
      combined += fcAcc * 0.3;
      weight += 0.3;
    }
    const accuracy = weight > 0 ? Math.round((combined / weight) * 100) : 0;

    totalWeightedScore += combined;
    totalWeight += weight;

    let status = 'developing';
    if (accuracy < 65 || t.flashcardMissed >= 2) {
      status = 'weak';
    } else if (accuracy >= 80 && t.flashcardMissed === 0) {
      status = 'strong';
    }

    return {
      ...t,
      accuracy,
      status,
    };
  });

  topics.sort((a, b) => a.accuracy - b.accuracy);

  const overallAccuracy =
    totalWeight > 0 ? Math.round((totalWeightedScore / totalWeight) * 100) : null;

  return {
    hasPerformanceData: true,
    overallAccuracy,
    quizAttemptsCount: quizAttempts.length,
    flashcardsReviewedCount: reviewedCardEntries.length,
    topics,
    weakTopics: topics.filter((t) => t.status === 'weak').map((t) => t.topic),
    strongTopics: topics.filter((t) => t.status === 'strong').map((t) => t.topic),
    missedFlashcardTopics: Array.from(
      new Set(frequentlyMissedCards.map((c) => c.topic))
    ),
    frequentlyMissedCards,
  };
}

export function getAdaptiveFlashcardOrder(flashcards, flashcardStats = {}, weakTopics = []) {
  const weakSet = new Set(weakTopics);
  return [...(flashcards || [])].sort((a, b) => {
    const sa = flashcardStats[a.id] || {};
    const sb = flashcardStats[b.id] || {};

    const aNeeds = sa.lastStatus === 'needs_revision' ? 1 : 0;
    const bNeeds = sb.lastStatus === 'needs_revision' ? 1 : 0;
    if (aNeeds !== bNeeds) return bNeeds - aNeeds;

    const aMisses = sa.needsRevisionCount || 0;
    const bMisses = sb.needsRevisionCount || 0;
    if (aMisses !== bMisses) return bMisses - aMisses;

    const aWeak = weakSet.has(a.topic) ? 1 : 0;
    const bWeak = weakSet.has(b.topic) ? 1 : 0;
    if (aWeak !== bWeak) return bWeak - aWeak;

    const aSeen = (sa.knownCount || 0) + (sa.needsRevisionCount || 0);
    const bSeen = (sb.knownCount || 0) + (sb.needsRevisionCount || 0);
    return aSeen - bSeen;
  });
}
