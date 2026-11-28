import React from 'react';
import { FolderOpen, Trash2, ArrowRight, BookOpen } from 'lucide-react';

export default function LibraryView({
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onNavigate,
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Personal Study Library
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          All study sessions, flashcard mastery, quiz attempts, rescue plans, and cached audio are saved locally in your browser.
        </p>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <FolderOpen className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 font-display text-base font-bold text-slate-900">
            Your library is empty
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Create your first study session from the Dashboard to save it here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Go to Dashboard <ArrowRight className="h-3.5 w-3.5" />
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
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition ${
                  isActive ? 'border-indigo-400 ring-1 ring-indigo-200' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {s.subject}
                    </span>
                    {isActive && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-bold text-slate-900 line-clamp-2">
                    {s.title}
                  </h3>
                  <div className="mt-2 space-y-1 text-xs text-slate-500">
                    <div>
                      {s.smartNotes?.topics?.length || 0} topics • {s.flashcards?.length || 0} flashcards •{' '}
                      {s.quiz?.length || 0} MCQs
                    </div>
                    {latestQuiz && (
                      <div className="font-medium text-slate-700">
                        Last Quiz: {latestQuiz.percentage}% ({latestQuiz.correctCount}/
                        {latestQuiz.totalQuestions})
                      </div>
                    )}
                    <div className="text-[11px] text-slate-400">
                      Updated {new Date(s.updatedAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectSession(s.id, true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Open Session
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(s.id)}
                    aria-label={`Delete ${s.title}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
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
