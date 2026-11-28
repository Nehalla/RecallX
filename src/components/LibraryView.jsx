import React from 'react';
import { FolderOpen, Trash2, BookOpen, ArrowRight, Clock, Award, Layers } from 'lucide-react';

export default function LibraryView({
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onNavigate,
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 border border-indigo-100">
            Client Persistence
          </span>
          <span className="text-xs font-medium text-slate-500">
            IndexedDB Local Storage
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Personal Study Library
        </h1>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          All study sessions, flashcard telemetry, quiz attempts, rescue plans, and cached audio files persist locally in your browser.
        </p>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
            <FolderOpen className="h-7 w-7" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Your study library is empty
          </h2>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Create your first study session from the Dashboard to save it here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-95"
          >
            Go to Dashboard <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sessions.map((s) => {
            const isActive = s.id === activeSessionId;
            const latestQuiz = s.quizAttempts?.[s.quizAttempts.length - 1];
            return (
              <div
                key={s.id}
                className={`interactive-card flex flex-col justify-between rounded-3xl border bg-white p-6 shadow-xs transition-all ${
                  isActive
                    ? 'border-indigo-400 ring-2 ring-indigo-200 shadow-md shadow-indigo-500/10'
                    : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 border border-indigo-100/60">
                      {s.subject}
                    </span>
                    {isActive && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                        Active Deck
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-base font-extrabold text-slate-900 line-clamp-2 leading-snug">
                    {s.title}
                  </h3>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Layers className="h-3.5 w-3.5 text-indigo-500" />
                      <span>
                        {s.smartNotes?.topics?.length || 0} topics • {s.flashcards?.length || 0} cards • {s.quiz?.length || 0} MCQs
                      </span>
                    </div>
                    {latestQuiz && (
                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                        <Award className="h-3.5 w-3.5 text-amber-500" />
                        <span>
                          Last Quiz: {latestQuiz.percentage}% ({latestQuiz.correctCount}/
                          {latestQuiz.totalQuestions})
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 pt-1">
                      <Clock className="h-3 w-3" />
                      <span>Updated {new Date(s.updatedAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectSession(s.id, true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-2xs hover:bg-indigo-700 transition-all active:scale-95"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Open Session
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(s.id)}
                    aria-label={`Delete ${s.title}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-all active:scale-95"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
