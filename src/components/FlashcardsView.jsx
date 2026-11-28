import React, { useState, useMemo, useEffect } from 'react';
import {
  RotateCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RefreshCw,
  Layers,
  Sparkles,
  Zap,
} from 'lucide-react';
import { getAdaptiveFlashcardOrder } from '../lib/analytics';

export default function FlashcardsView({ session, analysis, onUpdateFlashcard }) {
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'missed'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [feedbackEffect, setFeedbackEffect] = useState(null); // 'known' | 'needs_revision'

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
    setFeedbackEffect(status);
    setTimeout(() => setFeedbackEffect(null), 400);

    await onUpdateFlashcard(currentCard.id, status);
    setIsFlipped(false);
    if (currentIndex < orderedCards.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const progressPct =
    orderedCards.length > 0 ? Math.round(((currentIndex + 1) / orderedCards.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header & Progress */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 border border-indigo-100">
              Adaptive Flashcards
            </span>
            <span className="text-xs font-medium text-slate-500">
              Powered by spaced repetition telemetry
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Active Recall Deck
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/60 shrink-0">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                filterMode === 'all'
                  ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Cards ({totalCards})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('missed')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                filterMode === 'missed'
                  ? 'bg-white text-rose-700 shadow-xs ring-1 ring-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Needs Revision ({missedCount})
            </button>
          </div>
        </div>
      </div>

      {/* Mastery Bar */}
      <div className="grid grid-cols-3 gap-3.5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4.5 text-center shadow-xs">
          <div className="text-2xl font-black text-slate-900">{totalCards}</div>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">Deck Total</div>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4.5 text-center shadow-xs">
          <div className="text-2xl font-black text-emerald-700">{knownCount}</div>
          <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider mt-0.5">Mastered</div>
        </div>
        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4.5 text-center shadow-xs">
          <div className="text-2xl font-black text-rose-700">{missedCount}</div>
          <div className="text-xs font-bold text-rose-800 uppercase tracking-wider mt-0.5">Targeted Review</div>
        </div>
      </div>

      {orderedCards.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
            <Layers className="h-7 w-7" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {filterMode === 'missed'
              ? 'Zero cards marked for revision'
              : 'No flashcards available in this session'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            {filterMode === 'missed'
              ? 'Terrific job! Switch to "All Cards" to review the full deck again.'
              : 'Try generating a study session with richer lecture notes.'}
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Deck Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>
                Card {currentIndex + 1} of {orderedCards.length}
              </span>
              {analysis?.weakTopics?.includes(currentCard.topic) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-bold text-amber-800">
                  <Sparkles className="h-3.5 w-3.5" /> High Priority: Weak Topic
                </span>
              )}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Flip Card with Smooth 3D animation */}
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
            className={`perspective-1000 cursor-pointer select-none transition-transform duration-200 active:scale-[0.99] ${
              feedbackEffect === 'known' ? 'ring-4 ring-emerald-400 rounded-3xl' : ''
            } ${feedbackEffect === 'needs_revision' ? 'ring-4 ring-rose-400 rounded-3xl' : ''}`}
          >
            <div
              className={`relative min-h-80 w-full rounded-3xl transition-transform duration-500 transform-style-3d shadow-md hover:shadow-lg ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front (Question) */}
              <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-8 backface-hidden">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 border border-indigo-100">
                    {currentCard.topic}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    {currentCard.difficulty}
                  </span>
                </div>

                <div className="my-auto py-5 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2.5">
                    Question • Card {currentIndex + 1}
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-extrabold leading-snug text-slate-900">
                    {currentCard.question}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-400 bg-slate-50 py-2 rounded-xl border border-slate-100">
                  <RotateCw className="h-3.5 w-3.5" />
                  Click card or press Spacebar to flip
                </div>
              </div>

              {/* Back (Answer) */}
              <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 via-violet-50/40 to-white p-8 backface-hidden rotate-y-180">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white shadow-2xs">
                    {currentCard.topic}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    Ref: {currentCard.sourceRef || 'Source Material'}
                  </span>
                </div>

                <div className="my-auto py-5 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 mb-2.5">
                    Verified Answer
                  </div>
                  <p className="text-base sm:text-lg font-semibold leading-relaxed text-slate-900">
                    {currentCard.answer}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-bold text-indigo-600 bg-indigo-100/60 py-2 rounded-xl border border-indigo-200/60">
                  <RotateCw className="h-3.5 w-3.5" />
                  Click to view question
                </div>
              </div>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => {
                  setCurrentIndex((i) => Math.max(0, i - 1));
                  setIsFlipped(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-40 transition-all active:scale-95"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-40 transition-all active:scale-95"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleMark('needs_revision')}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-xs font-bold text-rose-700 shadow-2xs hover:bg-rose-100/80 sm:flex-none transition-all active:scale-95"
              >
                <RefreshCw className="h-4 w-4 text-rose-600" /> Needs Revision
              </button>
              <button
                type="button"
                onClick={() => handleMark('known')}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 sm:flex-none transition-all active:scale-95"
              >
                <CheckCircle2 className="h-4 w-4" /> Mark Known
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
