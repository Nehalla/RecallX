import React, { useState, useMemo, useEffect } from 'react';
import {
  RotateCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RefreshCw,
  Layers,
  Sparkles,
} from 'lucide-react';
import { getAdaptiveFlashcardOrder } from '../lib/analytics';

export default function FlashcardsView({ session, analysis, onUpdateFlashcard }) {
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'missed'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const orderedCards = useMemo(() => {
    const base = getAdaptiveFlashcardOrder(
      session?.flashcards || [],
      session?.flashcardStats || {},
      analysis?.weakTopics || []
    );
    if (filterMode === 'missed') {
      return base.filter(
        (c) => session?.flashcardStats?.[c.id]?.lastStatus === 'needs_revision'
      );
    }
    return base;
  }, [session?.flashcards, session?.flashcardStats, analysis?.weakTopics, filterMode]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [session?.id, filterMode]);

  if (!session) return null;

  const stats = session.flashcardStats || {};
  const totalCards = session.flashcards?.length || 0;
  const knownCount = Object.values(stats).filter((s) => s.lastStatus === 'known').length;
  const missedCount = Object.values(stats).filter(
    (s) => s.lastStatus === 'needs_revision'
  ).length;

  const currentCard = orderedCards[currentIndex];

  const handleMark = async (status) => {
    if (!currentCard) return;
    await onUpdateFlashcard(currentCard.id, status);
    setIsFlipped(false);
    if (currentIndex < orderedCards.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Progress */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Intelligent Flashcards
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Missed cards and weak topics are automatically prioritized first.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filterMode === 'all'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({totalCards})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('missed')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filterMode === 'missed'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Needs Revision ({missedCount})
            </button>
          </div>
        </div>
      </div>

      {/* Mastery Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center">
          <div className="text-xl font-bold text-slate-900">{totalCards}</div>
          <div className="text-xs text-slate-500">Total Cards</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-center">
          <div className="text-xl font-bold text-emerald-700">{knownCount}</div>
          <div className="text-xs text-emerald-700 font-medium">Known</div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 text-center">
          <div className="text-xl font-bold text-rose-700">{missedCount}</div>
          <div className="text-xs text-rose-700 font-medium">Needs Revision</div>
        </div>
      </div>

      {orderedCards.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Layers className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 font-display text-base font-bold text-slate-900">
            {filterMode === 'missed'
              ? 'No cards currently marked for revision'
              : 'No flashcards available'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {filterMode === 'missed'
              ? 'Great job! Switch back to "All" to review the full deck.'
              : 'Try generating a study session with richer notes.'}
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Card Progress */}
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>
              Card {currentIndex + 1} of {orderedCards.length}
            </span>
            {analysis?.weakTopics?.includes(currentCard.topic) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                <Sparkles className="h-3 w-3" /> Prioritized Weak Topic
              </span>
            )}
          </div>

          {/* Flip Card */}
          <div
            role="button"
            tabIndex={0}
            aria-label={isFlipped ? 'Flashcard answer, press to show question' : 'Flashcard question, press to reveal answer'}
            onClick={() => setIsFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setIsFlipped((f) => !f);
              } else if (e.key === 'ArrowRight' && currentIndex < orderedCards.length - 1) {
                setCurrentIndex((i) => i + 1);
                setIsFlipped(false);
              } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
                setCurrentIndex((i) => i - 1);
                setIsFlipped(false);
              }
            }}
            className="perspective-1000 cursor-pointer select-none"
          >
            <div
              className={`relative min-h-72 w-full rounded-3xl transition-transform duration-500 transform-style-3d ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front (Question) */}
              <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm backface-hidden">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {currentCard.topic}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-600">
                    {currentCard.difficulty}
                  </span>
                </div>

                <div className="my-auto py-4 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Question
                  </div>
                  <p className="font-display text-lg font-bold leading-snug text-slate-900 sm:text-xl">
                    {currentCard.question}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400">
                  <RotateCw className="h-3.5 w-3.5" />
                  Click or press Space to flip
                </div>
              </div>

              {/* Back (Answer) */}
              <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-indigo-200 bg-indigo-50/60 p-7 shadow-sm backface-hidden rotate-y-180">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-700">
                    {currentCard.topic}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {currentCard.sourceRef || 'Source material'}
                  </span>
                </div>

                <div className="my-auto py-4 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-500 mb-2">
                    Answer
                  </div>
                  <p className="text-base font-medium leading-relaxed text-slate-900 sm:text-lg">
                    {currentCard.answer}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-500">
                  <RotateCw className="h-3.5 w-3.5" />
                  Click to view question
                </div>
              </div>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => {
                  setCurrentIndex((i) => Math.max(0, i - 1));
                  setIsFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <button
                type="button"
                disabled={currentIndex >= orderedCards.length - 1}
                onClick={() => {
                  setCurrentIndex((i) => Math.min(orderedCards.length - 1, i + 1));
                  setIsFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleMark('needs_revision')}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 sm:flex-none"
              >
                <RefreshCw className="h-4 w-4" /> Needs Revision
              </button>
              <button
                type="button"
                onClick={() => handleMark('known')}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 sm:flex-none"
              >
                <CheckCircle2 className="h-4 w-4" /> Known
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
