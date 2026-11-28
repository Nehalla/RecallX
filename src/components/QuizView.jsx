import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  ArrowRight,
  AlertCircle,
  Sparkles,
  BarChart3,
  Check,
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
      <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
          <AlertCircle className="h-7 w-7" />
        </div>
        <h2 className="font-display text-lg font-bold text-slate-900">
          No quiz questions available
        </h2>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          This session did not produce multiple-choice questions. Try uploading more detailed notes.
        </p>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === activeQuestions.length;
  const progressPct =
    activeQuestions.length > 0 ? Math.round((answeredCount / activeQuestions.length) * 100) : 0;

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
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 border border-indigo-100">
              Interactive Assessment
            </span>
            <span className="text-xs font-medium text-slate-500">
              Source-Grounded MCQs
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            AI Exam Simulator
          </h1>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            {questionSubsetIds
              ? `Targeted Retry: ${activeQuestions.length} missed question(s)`
              : `${activeQuestions.length} questions • Real-time explanation feedback`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-2 text-right">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Answered</div>
            <div className="text-sm font-black text-indigo-700">
              {answeredCount} / {activeQuestions.length}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRestartFull}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-all active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" /> Restart
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Results Banner */}
      {submittedResult && (
        <section className="relative overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-900 via-indigo-800 to-violet-900 text-white p-7 sm:p-8 shadow-lg shadow-indigo-950/15 space-y-6">
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-white backdrop-blur-md border border-white/20 shadow-md">
                <Award className="h-8 w-8 text-amber-300" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-indigo-200">
                  Quiz Completed • Live Mastery Telemetry
                </div>
                <div className="font-display text-3xl font-extrabold text-white mt-0.5">
                  {submittedResult.correctCount} of {submittedResult.totalQuestions} Correct ({submittedResult.percentage}%)
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {submittedResult.incorrectQuestionIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleRetryIncorrect}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-500 hover:bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all active:scale-95"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry {submittedResult.incorrectQuestionIds.length} Missed
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('rescue')}
                className="inline-flex items-center gap-2 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 px-5 py-2.5 text-xs font-bold shadow-md transition-all active:scale-95"
              >
                <span>Update Exam Rescue Plan</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Topic Breakdown Cards */}
          <div className="relative z-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 pt-2">
            {submittedResult.topicBreakdown.map((tb) => (
              <div key={tb.topic} className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <div className="text-xs font-bold text-white truncate">{tb.topic}</div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-indigo-200 font-medium">
                    {tb.correct} / {tb.total} correct
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      tb.accuracy >= 80
                        ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/40'
                        : tb.accuracy >= 60
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                        : 'bg-rose-400/20 text-rose-300 border border-rose-400/40'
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
      <div className="space-y-5">
        {activeQuestions.map((q, qIdx) => {
          const selected = answers[q.id];
          const hasAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                    Q{qIdx + 1}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 border border-slate-200/60">
                    {q.topic}
                  </span>
                </div>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {q.difficulty}
                </span>
              </div>

              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
                {q.question}
              </h3>

              <div className="grid gap-3">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selected === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let style =
                    'border-slate-200/90 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/30';
                  if (hasAnswered) {
                    if (isThisCorrect) {
                      style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-200';
                    } else if (isThisSelected && !isThisCorrect) {
                      style = 'border-rose-400 bg-rose-50 text-rose-950 font-bold ring-2 ring-rose-200';
                    } else {
                      style = 'border-slate-200/60 bg-slate-50/50 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`group flex items-center justify-between gap-3.5 rounded-2xl border px-4.5 py-3.5 text-left text-sm transition-all ${style}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold border ${
                            hasAnswered && isThisCorrect
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : hasAnswered && isThisSelected
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-slate-100 text-slate-600 border-slate-200 group-hover:bg-indigo-100 group-hover:text-indigo-700'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </div>
                      {hasAnswered && isThisCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {hasAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div
                  className={`rounded-2xl p-4 text-xs leading-relaxed font-medium ${
                    isCorrect
                      ? 'bg-emerald-50 text-emerald-950 border border-emerald-200/90'
                      : 'bg-rose-50 text-rose-950 border border-rose-200/90'
                  }`}
                >
                  <span className="font-bold text-sm block mb-1">
                    {isCorrect ? '✓ Verified Correct' : '✗ Knowledge Gap Identified'}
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
        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleFinishQuiz}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-700 transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {allAnswered ? (
              <>
                <Check className="h-4.5 w-4.5" />
                Submit Quiz & Calculate Weakness Telemetry
              </>
            ) : (
              `Answer all questions (${answeredCount}/${activeQuestions.length}) to complete`
            )}
          </button>
        </div>
      )}
    </div>
  );
}
