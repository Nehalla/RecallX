import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Layers,
  CheckSquare,
  Headphones,
  Clock,
  FolderOpen,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'notes', label: 'Smart Notes', icon: FileText, requiresSession: true },
  { id: 'flashcards', label: 'Flashcards', icon: Layers, requiresSession: true },
  { id: 'quiz', label: 'Quiz', icon: CheckSquare, requiresSession: true },
  { id: 'audio', label: 'Audio Tutor', icon: Headphones, requiresSession: true },
  { id: 'rescue', label: 'Exam Rescue', icon: Clock, requiresSession: true },
  { id: 'library', label: 'My Library', icon: FolderOpen },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  activeSession,
  health,
  mobileOpen,
  onCloseMobile,
}) {
  const geminiReady = health?.providers?.gemini?.configured;
  const sarvamReady = health?.providers?.sarvam?.configured;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-lg font-bold tracking-tight text-slate-900">
              RecallX
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              Adaptive Exam Prep
            </div>
          </div>
        </div>

        {/* Active Session Pill */}
        <div className="px-4 pt-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Active Session
            </div>
            {activeSession ? (
              <div className="mt-1">
                <div className="truncate text-sm font-semibold text-slate-800" title={activeSession.title}>
                  {activeSession.title}
                </div>
                <div className="mt-0.5 text-xs text-indigo-600 font-medium">
                  {activeSession.subject}
                </div>
              </div>
            ) : (
              <div className="mt-1 text-xs text-slate-500">
                Upload notes or open a saved session to begin.
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const disabled = item.requiresSession && !activeSession;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile?.();
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : disabled
                    ? 'cursor-not-allowed text-slate-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    isActive ? 'text-indigo-600' : disabled ? 'text-slate-300' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Provider Health Status */}
        <div className="border-t border-slate-100 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            System Readiness
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Gemini AI</span>
              {health ? (
                geminiReady ? (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                    <AlertCircle className="h-3.5 w-3.5" /> Key Missing
                  </span>
                )
              ) : (
                <span className="text-slate-400">Checking...</span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Sarvam Audio</span>
              {health ? (
                sarvamReady ? (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                    <AlertCircle className="h-3.5 w-3.5" /> Key Missing
                  </span>
                )
              ) : (
                <span className="text-slate-400">Checking...</span>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
