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
  ChevronRight,
  GraduationCap,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'notes', label: 'Smart Notes', icon: FileText, requiresSession: true, badge: 'Source' },
  { id: 'flashcards', label: 'Flashcards', icon: Layers, requiresSession: true, badge: 'Adaptive' },
  { id: 'quiz', label: 'AI Quiz', icon: CheckSquare, requiresSession: true, badge: 'MCQ' },
  { id: 'audio', label: 'Audio Tutor', icon: Headphones, requiresSession: true, badge: 'EN/HI/OR' },
  { id: 'rescue', label: 'Exam Rescue', icon: Clock, requiresSession: true, badge: 'Timed' },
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
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200/80 bg-white/95 shadow-lg lg:shadow-none backdrop-blur-md transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 text-white shadow-md shadow-indigo-500/20 ring-4 ring-indigo-50">
            <GraduationCap className="h-6 w-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xl font-extrabold tracking-tight text-slate-900">
                Recall<span className="text-indigo-600">X</span>
              </span>
              <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 ring-1 ring-indigo-200/60">
                PRO
              </span>
            </div>
            <div className="text-[11px] font-semibold text-slate-500 tracking-wide">
              Adaptive Exam Prep
            </div>
          </div>
        </div>

        {/* Active Session Pill */}
        <div className="px-4 pt-4">
          <div
            className={`rounded-2xl border p-3.5 transition-all ${
              activeSession
                ? 'border-indigo-100 bg-gradient-to-br from-indigo-50/70 to-violet-50/40 shadow-xs'
                : 'border-slate-200/70 bg-slate-50/70'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Active Deck</span>
              {activeSession && (
                <span className="inline-flex items-center gap-1 font-semibold text-indigo-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                  Live
                </span>
              )}
            </div>
            {activeSession ? (
              <div className="mt-1.5">
                <div
                  className="truncate text-sm font-bold text-slate-900"
                  title={activeSession.title}
                >
                  {activeSession.title}
                </div>
                <div className="mt-0.5 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span className="truncate text-indigo-600 font-semibold">{activeSession.subject}</span>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {activeSession.flashcards?.length || 0} cards
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-1.5 text-xs text-slate-500 leading-snug">
                Upload notes or pick a session to activate tools.
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto" aria-label="Primary Navigation">
          <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Study Toolkit
          </div>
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
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : disabled
                    ? 'cursor-not-allowed text-slate-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 transition-transform group-hover:scale-105 ${
                      isActive ? 'text-white' : disabled ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && !disabled && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-indigo-500 text-indigo-50'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200/80'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Provider Readiness Status */}
        <div className="border-t border-slate-100 p-4 bg-slate-50/50">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            <span>Model Connections</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200/70 shadow-2xs">
              <span className="font-semibold text-slate-700">Gemini 3.5 Flash</span>
              {health ? (
                geminiReady ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                    <AlertCircle className="h-3.5 w-3.5" /> Missing
                  </span>
                )
              ) : (
                <span className="text-slate-400">Checking...</span>
              )}
            </div>
            <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200/70 shadow-2xs">
              <span className="font-semibold text-slate-700">Sarvam Bulbul v3</span>
              {health ? (
                sarvamReady ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                    <AlertCircle className="h-3.5 w-3.5" /> Missing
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
