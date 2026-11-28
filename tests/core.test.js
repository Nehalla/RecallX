import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuizScore,
  computeWeaknessAnalysis,
  getAdaptiveFlashcardOrder,
} from '../src/lib/analytics.js';
import { normalizeRescuePlan, validateStudyPayload } from '../api/_lib/validators.js';
import { chunkTextAtSentenceBoundaries } from '../api/_lib/sarvam.js';

test('calculateQuizScore computes exact counts and topic breakdown', () => {
  const questions = [
    { id: 'q1', topic: 'Thermodynamics', correctIndex: 1 },
    { id: 'q2', topic: 'Thermodynamics', correctIndex: 0 },
    { id: 'q3', topic: 'Optics', correctIndex: 2 },
  ];
  const answers = { q1: 1, q2: 2, q3: 2 };
  const result = calculateQuizScore(questions, answers);

  assert.equal(result.correctCount, 2);
  assert.equal(result.totalQuestions, 3);
  assert.equal(result.percentage, 67);
  assert.deepEqual(result.incorrectQuestionIds, ['q2']);
  assert.equal(result.topicBreakdown.length, 2);
});

test('computeWeaknessAnalysis returns empty state when no student data exists', () => {
  const analysis = computeWeaknessAnalysis({
    flashcards: [{ id: 'f1', topic: 'Algebra', question: 'Q', answer: 'A' }],
    flashcardStats: {},
    quizAttempts: [],
  });
  assert.equal(analysis.hasPerformanceData, false);
  assert.equal(analysis.overallAccuracy, null);
});

test('computeWeaknessAnalysis identifies weak and strong topics accurately', () => {
  const analysis = computeWeaknessAnalysis({
    flashcards: [
      { id: 'f1', topic: 'Kinematics', question: 'Q1', answer: 'A1' },
      { id: 'f2', topic: 'Optics', question: 'Q2', answer: 'A2' },
    ],
    flashcardStats: {
      f1: { knownCount: 0, needsRevisionCount: 3, lastStatus: 'needs_revision' },
      f2: { knownCount: 2, needsRevisionCount: 0, lastStatus: 'known' },
    },
    quizAttempts: [
      {
        topicBreakdown: [
          { topic: 'Kinematics', correct: 0, total: 2 },
          { topic: 'Optics', correct: 2, total: 2 },
        ],
      },
    ],
  });

  assert.equal(analysis.hasPerformanceData, true);
  assert.ok(analysis.weakTopics.includes('Kinematics'));
  assert.ok(analysis.strongTopics.includes('Optics'));
  assert.equal(analysis.frequentlyMissedCards.length, 1);
  assert.equal(analysis.frequentlyMissedCards[0].id, 'f1');
});

test('getAdaptiveFlashcardOrder prioritizes needs_revision and weak topics', () => {
  const cards = [
    { id: 'c1', topic: 'Optics' },
    { id: 'c2', topic: 'Kinematics' },
  ];
  const stats = {
    c1: { knownCount: 2, needsRevisionCount: 0, lastStatus: 'known' },
    c2: { knownCount: 0, needsRevisionCount: 2, lastStatus: 'needs_revision' },
  };
  const ordered = getAdaptiveFlashcardOrder(cards, stats, ['Kinematics']);
  assert.equal(ordered[0].id, 'c2');
});

test('normalizeRescuePlan strictly caps totalAllocatedMinutes <= totalAvailableMinutes', () => {
  const plan = normalizeRescuePlan(
    {
      strategySummary: 'Focus on weak areas',
      isPersonalized: true,
      tasks: [
        { topic: 'A', activityType: 'summary', title: 'Read A', durationMinutes: 25, priority: 'high', reason: 'Weak' },
        { topic: 'B', activityType: 'quiz', title: 'Quiz B', durationMinutes: 25, priority: 'medium', reason: 'Practice' },
      ],
    },
    30
  );
  assert.equal(plan.totalAvailableMinutes, 30);
  assert.ok(plan.totalAllocatedMinutes <= 30);
});

test('validateStudyPayload handles unreadable documents honestly', () => {
  const res = validateStudyPayload({
    title: 'Blank Scan',
    subject: 'Unknown',
    documentStatus: 'unreadable',
    unreadableReason: 'The image is completely blank.',
  });
  assert.equal(res.documentStatus, 'unreadable');
  assert.equal(res.flashcards.length, 0);
  assert.equal(res.quiz.length, 0);
});

test('chunkTextAtSentenceBoundaries splits long Odia/Hindi/English text cleanly', () => {
  const text = 'Sentence one is here. Sentence two is also here. Sentence three ends it.';
  const chunks = chunkTextAtSentenceBoundaries(text, 45);
  assert.ok(chunks.length >= 2);
  for (const c of chunks) {
    assert.ok(c.length <= 45);
  }
});
