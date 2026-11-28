import React, { useState } from 'react';
import {
  Clock,
  Sparkles,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Loader2,
  Info,
} from 'lucide-react';
import { generateExamRescuePlan } from '../lib/api';

const PRESETS = [
  { label: '30 min', minutes: 30 },
  { label: '1 hour', minutes: 60 },
  { label: '2 hours', minutes: 120 },
  { label: '3 hours', minutes: 180 },
];

const ACTIVITY_LABELS = {
  summary: 'Read Summary',
  formulas: 'Review Formulas',
  flashcards: 'Practice Flashcards',
  quiz: 'Attempt Quiz',
  final_revision: 'Final Revision',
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
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Exam Rescue Mode
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Time-boxed revision schedule prioritized by exam weight and your actual performance.
            </p>
          </div>
          {analysis?.hasPerformanceData ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" /> Personalized with Quiz & Flashcard Data
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <Info className="h-3.5 w-3.5" /> Source-Based Plan (No Quiz Data Yet)
            </span>
          )}
        </div>

        {/* Presets + Custom */}
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-2">
              Time Remaining Before Exam
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.minutes}
                  type="button"
                  onClick={() => {
                    setSelectedMinutes(p.minutes);
                    setCustomMinutes('');
                  }}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition border ${
                    !customMinutes && selectedMinutes === p.minutes
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="w-36">
            <label htmlFor="custom-minutes" className="block text-xs font-semibold text-slate-700 mb-2">
              Custom (mins)
            </label>
            <input
              id="custom-minutes"
              type="number"
              min={10}
              max={1440}
              placeholder="e.g. 45"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Building Schedule...
              </>
            ) : (
              <>
                <Clock className="h-4 w-4" />
                {plan ? 'Regenerate Rescue Plan' : 'Generate Rescue Plan'}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Plan Display */}
      {plan ? (
        <div className="space-y-4">
          {/* Progress & Time Allocation Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            {!plan.isPersonalized && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <span>
                  This is a <strong>source-based initial plan</strong> because no quiz or flashcard performance data was available when it was generated. Take a quick quiz and regenerate to personalize!
                </span>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-bold text-slate-900">
                  Allocated {plan.totalAllocatedMinutes} of {plan.totalAvailableMinutes} minutes
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{plan.strategySummary}</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-indigo-700">{completionPct}%</div>
                <div className="text-[11px] text-slate-500">
                  {completedTasks}/{totalTasks} tasks done
                </div>
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          {/* Task List */}
          <div className="space-y-3">
            {plan.tasks.map((task) => (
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
                className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${
                  task.completed
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : 'border-slate-200 bg-white hover:border-indigo-300'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {task.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-300" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        task.priority === 'high'
                          ? 'bg-rose-100 text-rose-700'
                          : task.priority === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {task.priority} priority
                    </span>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {ACTIVITY_LABELS[task.activityType] || task.activityType}
                    </span>
                    <span className="text-xs font-bold text-slate-700">
                      • {task.durationMinutes} min
                    </span>
                  </div>

                  <h3
                    className={`mt-1.5 text-sm font-bold ${
                      task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {task.title} ({task.topic})
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{task.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Clock className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 font-display text-base font-bold text-slate-900">
            Ready to rescue your exam prep
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
            Choose how much time you have left and click "Generate Rescue Plan" to get a prioritized, minute-by-minute revision schedule.
          </p>
        </div>
      )}
    </div>
  );
}
