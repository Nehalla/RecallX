import React, { useState } from 'react';
import {
  Clock,
  Sparkles,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Loader2,
  Info,
  CalendarCheck,
  Flame,
  Check,
  ArrowRight,
  ListOrdered,
} from 'lucide-react';
import { generateExamRescuePlan } from '../lib/api';

const PRESETS = [
  { label: '30 min', minutes: 30, tag: 'Sprint' },
  { label: '1 hour', minutes: 60, tag: 'Standard' },
  { label: '2 hours', minutes: 120, tag: 'Deep Dive' },
  { label: '3 hours', minutes: 180, tag: 'Comprehensive' },
];

const ACTIVITY_META = {
  summary: { label: 'Read Summary', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  formulas: { label: 'Review Formulas', color: 'bg-violet-50 text-violet-700 border-violet-200' },
  flashcards: { label: 'Practice Flashcards', color: 'bg-teal-50 text-teal-800 border-teal-200' },
  quiz: { label: 'Attempt Quiz', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  final_revision: { label: 'Final Revision', color: 'bg-amber-50 text-amber-800 border-amber-200' },
};

export default function ExamRescueView({ session, analysis, onSaveRescuePlan }) {
  const [selectedMinutes, setSelectedMinutes] = useState(
    session?.rescuePlan?.totalAvailableMinutes || 60
  );
  const [customMinutes, setCustomMinutes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!session) return null;

  const plan = session.rescuePlan;
  const effectiveMinutes = customMinutes ? Number(customMinutes) : selectedMinutes;

  const handleGenerate = async () => {
    setError('');
    const mins = Math.round(Number(effectiveMinutes));
    if (!Number.isFinite(mins) || mins < 10 || mins > 1440) {
      setError('Please enter a duration between 10 and 1440 minutes.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await generateExamRescuePlan({
        totalMinutes: mins,
        title: session.title,
        topics: session.smartNotes?.topics || [],
        chapterSummary: session.smartNotes?.chapterSummary || '',
        performanceSummary: analysis,
      });
      await onSaveRescuePlan(result);
    } catch (err) {
      setError(err.message || 'Failed to generate Exam Rescue plan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    if (!plan) return;
    const updated = {
      ...plan,
      tasks: plan.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    };
    await onSaveRescuePlan(updated);
  };

  const completedTasks = plan?.tasks?.filter((t) => t.completed).length || 0;
  const totalTasks = plan?.tasks?.length || 0;
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header & Time Selector */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 border border-amber-200/60">
                Primary Innovation
              </span>
              <span className="text-xs font-medium text-slate-500">
                Time-Constrained Revision Engine
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Exam Rescue Mode
            </h1>
            <p className="mt-1 text-xs text-slate-500 font-medium">
              Specify your exact time remaining. RecallX computes a strictly bounded revision timeline.
            </p>
          </div>

          {analysis?.hasPerformanceData ? (
            <span className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200/80 px-4 py-2 text-xs font-bold text-emerald-800 shadow-2xs">
              <Sparkles className="h-4 w-4 text-emerald-600" /> Personalized With Quiz Telemetry
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-2xl bg-amber-50 border border-amber-200/80 px-4 py-2 text-xs font-bold text-amber-800 shadow-2xs">
              <Info className="h-4 w-4 text-amber-600" /> Source-Based Plan (Practice Quiz to Personalize)
            </span>
          )}
        </div>

        {/* Presets + Custom Duration */}
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Select Remaining Preparation Time
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            {PRESETS.map((p) => {
              const isSelected = !customMinutes && selectedMinutes === p.minutes;
              return (
                <button
                  key={p.minutes}
                  type="button"
                  onClick={() => {
                    setSelectedMinutes(p.minutes);
                    setCustomMinutes('');
                  }}
                  className={`interactive-card rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600 shadow-sm'
                      : 'border-slate-200/80 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-900">{p.label}</span>
                    <span className={`text-[10px] font-bold rounded-md px-1.5 py-0.5 ${
                      isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {p.tag}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500 font-medium">{p.minutes} minutes allocated</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center gap-2">
              <label htmlFor="custom-mins" className="text-xs font-bold text-slate-600 shrink-0">
                Custom Duration:
              </label>
              <input
                id="custom-mins"
                type="number"
                min={10}
                max={1440}
                placeholder="e.g. 45"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="w-28 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
              />
              <span className="text-xs text-slate-400 font-medium">mins</span>
            </div>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-60 ml-auto"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Computing Balanced Plan...
                </>
              ) : (
                <>
                  <Clock className="h-4 w-4" />
                  {plan ? 'Regenerate Rescue Schedule' : 'Generate Rescue Schedule'}
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-xs text-rose-900 shadow-2xs font-semibold">
            <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Plan Timeline Display */}
      {plan ? (
        <div className="space-y-4">
          {/* Progress & Time Allocation Summary */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            {!plan.isPersonalized && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 font-medium">
                <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <span>
                  <strong>Source-based initial schedule:</strong> Take an AI Quiz in this session to automatically recalculate task durations based on your actual mistakes!
                </span>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <CalendarCheck className="h-4.5 w-4.5 text-indigo-600" />
                  <span>
                    Allocated {plan.totalAllocatedMinutes} of {plan.totalAvailableMinutes} minutes
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 font-medium max-w-2xl leading-relaxed">
                  {plan.strategySummary}
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto">
                <div className="text-right">
                  <div className="text-xl font-black text-indigo-700">{completionPct}%</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {completedTasks}/{totalTasks} Done
                  </div>
                </div>
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-400"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          {/* Timeline Tasks */}
          <div className="relative pl-6 sm:pl-8 space-y-3 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
            {plan.tasks.map((task, idx) => {
              const meta = ACTIVITY_META[task.activityType] || {
                label: task.activityType,
                color: 'bg-slate-50 text-slate-700 border-slate-200',
              };

              return (
                <div
                  key={task.id}
                  onClick={() => handleToggleTask(task.id)}
                  role="checkbox"
                  aria-checked={task.completed}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      handleToggleTask(task.id);
                    }
                  }}
                  className={`group relative flex cursor-pointer items-start gap-4 rounded-2xl border p-4.5 transition-all ${
                    task.completed
                      ? 'border-emerald-200 bg-emerald-50/40 opacity-75'
                      : 'border-slate-200/80 bg-white hover:border-indigo-300 hover:shadow-xs'
                  }`}
                >
                  {/* Timeline bullet */}
                  <span
                    className={`absolute -left-6 sm:-left-8 top-5 flex h-4 w-4 items-center justify-center rounded-full border-2 bg-white transition-colors ${
                      task.completed
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-indigo-600'
                    }`}
                  >
                    {task.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>

                  <div className="mt-0.5 shrink-0">
                    {task.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-300 group-hover:text-indigo-400 transition-colors" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          task.priority === 'high'
                            ? 'bg-rose-100 text-rose-700'
                            : task.priority === 'medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {task.priority} Priority
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${meta.color}`}>
                        {meta.label}
                      </span>
                      <span className="text-xs font-extrabold text-slate-800">
                        {task.durationMinutes} min
                      </span>
                    </div>

                    <h3
                      className={`mt-1.5 text-sm font-bold ${
                        task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {task.title} <span className="text-xs font-semibold text-slate-500">({task.topic})</span>
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 font-medium leading-relaxed">{task.reason}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 mb-3">
            <Clock className="h-7 w-7" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Ready to generate your Exam Rescue schedule
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 font-medium leading-relaxed">
            Select your remaining preparation time above and click <strong>Generate Rescue Schedule</strong> to create a personalized, minute-by-minute plan prioritizing your weakest topics.
          </p>
        </div>
      )}
    </div>
  );
}
