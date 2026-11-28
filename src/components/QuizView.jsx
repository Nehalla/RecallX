import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { calculateQuizScore } from '../lib/analytics';

export default function QuizView({ session, onSaveQuizAttempt, onNavigate }) {
  const [questionSubsetIds, setQuestionSubsetIds] = useState(null); // null = full quiz
  const [answers, setAnswers] = useState({});
  const [submittedResult, setSubmittedResult] = useState(null);

  const activeQuestions = useMemo(() => {
    const all = session?.quiz || [];
    if (!questionSubsetIds) return all;
    const set = new Set(questionSubsetIds);
    return all.filter((q) => set.has(q.id));
  }, [session?.quiz, questionSubsetIds]);

  useEffect(() => {
    setQuestionSubsetIds(null);
    setAnswers({});
    setSubmittedResult(null);
  }, [session?.id]);

  if (!session) return null;

  if (!session.quiz?.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-slate-300" />
        <h2 className="mt-3 font-display text-base font-bold text-slate-900">
          No quiz questions available
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          This session did not produce validated multiple-choice questions.
        </p>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === activeQuestions.length;

  const handleSelectOption = (questionId, optionIdx) => {
    if (answers[questionId] !== undefined || submittedResult) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleFinishQuiz = async () => {
    const result = calculateQuizScore(activeQuestions, answers);
    setSubmittedResult(result);
    await onSaveQuizAttempt({
      timestamp: new Date().toISOString(),
      ...result,
    });
  };

  const handleRetryIncorrect = () => {
    if (!submittedResult?.incorrectQuestionIds?.length) return;
    setQuestionSubsetIds(submittedResult.incorrectQuestionIds);
    setAnswers({});
    setSubmittedResult(null);
  };

  const handleRestartFull = () => {
    setQuestionSubsetIds(null);
    setAnswers({});
    setSubmittedResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Interactive AI Quiz
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {questionSubsetIds
              ? `Retrying ${activeQuestions.length} incorrect question(s)`
              : `${activeQuestions.length} source-validated MCQs • Immediate feedback enabled`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
            Answered: {answeredCount} / {activeQuestions.length}
          </span>
          <button
            type="button"
            onClick={handleRestartFull}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restart
          </button>
        </div>
      </div>

      {/* Results Banner */}
      {submittedResult && (
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                  Quiz Completed
                </div>
                <div className="font-display text-2xl font-bold text-slate-900">
                  {submittedResult.correctCount} / {submittedResult.totalQuestions} Correct (
                  {submittedResult.percentage}%)
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {submittedResult.incorrectQuestionIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleRetryIncorrect}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry {submittedResult.incorrectQuestionIds.length} Incorrect
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('rescue')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Update Exam Rescue Plan <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Topic Breakdown */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {submittedResult.topicBreakdown.map((tb) => (
              <div key={tb.topic} className="rounded-xl border border-indigo-100 bg-white p-3.5">
                <div className="text-xs font-bold text-slate-800">{tb.topic}</div>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    {tb.correct}/{tb.total} correct
                  </span>
                  <span
                    className={`font-bold ${
                      tb.accuracy >= 80
                        ? 'text-emerald-600'
                        : tb.accuracy >= 60
                        ? 'text-amber-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {tb.accuracy}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {activeQuestions.map((q, qIdx) => {
          const selected = answers[q.id];
          const hasAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {q.topic}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-600">
                  {q.difficulty}
                </span>
              </div>

              <h3 className="font-display text-base font-bold text-slate-900">
                {qIdx + 1}. {q.question}
              </h3>

              <div className="grid gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selected === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let style =
                    'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/30';
                  if (hasAnswered) {
                    if (isThisCorrect) {
                      style = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold';
                    } else if (isThisSelected && !isThisCorrect) {
                      style = 'border-rose-400 bg-rose-50 text-rose-900';
                    } else {
                      style = 'border-slate-200 bg-slate-50/50 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${style}`}
                    >
                      <span>
                        <span className="mr-2 font-bold">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </span>
                      {hasAnswered && isThisCorrect && (
                        <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                      )}
                      {hasAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="h-4.5 w-4.5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div
                  className={`rounded-xl px-4 py-3 text-xs leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-rose-50 text-rose-900 border border-rose-200'
                  }`}
                >
                  <span className="font-bold">
                    {isCorrect ? 'Correct! ' : 'Incorrect. '}
                  </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Bar */}
      {!submittedResult && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleFinishQuiz}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {allAnswered
              ? 'Save & View Topic Breakdown'
              : `Answer all ${activeQuestions.length} questions to finish`}
          </button>
        </div>
      )}
    </div>
  );
}
