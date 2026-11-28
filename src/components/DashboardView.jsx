import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Layers,
  CheckSquare,
  Headphones,
  Clock,
  TrendingUp,
  BookOpen,
  Loader2,
  FileCheck2,
  Compass,
  Zap,
} from 'lucide-react';

const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB binary (~4 MB base64, safely under Vercel 4.5 MB limit)
const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];

const SAMPLE_LECTURE_TEXT = `Thermodynamics & Heat Engines — Lecture Summary
1. First Law of Thermodynamics: Energy cannot be created or destroyed, only transformed. Formula: ΔU = Q - W, where ΔU is the change in internal energy, Q is heat added to the system, and W is work done by the system.
2. Isobaric, Isochoric, Isothermal, and Adiabatic Processes:
- Isobaric: Constant pressure (W = PΔV).
- Isochoric: Constant volume (W = 0, so ΔU = Q).
- Isothermal: Constant temperature for an ideal gas (ΔU = 0, so Q = W).
- Adiabatic: No heat exchange (Q = 0, so ΔU = -W).
3. Second Law of Thermodynamics & Entropy: Heat flows spontaneously from a hotter body to a colder body. Entropy (S) of an isolated system never decreases (ΔS >= 0).
4. Carnot Engine Efficiency: The maximum theoretical efficiency of a heat engine operating between hot reservoir T_H and cold reservoir T_C (in Kelvin) is η = 1 - (T_C / T_H).`;

export default function DashboardView({
  activeSession,
  sessions,
  analysis,
  isGenerating,
  error,
  onGenerateStudy,
  onNavigate,
  onSelectSession,
}) {
  const [inputMode, setInputMode] = useState('file'); // 'file' | 'text'
  const [title, setTitle] = useState('');
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (file) => {
    setValidationError('');
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setValidationError('Unsupported file format. Please upload a PDF, PNG, JPG, or WEBP file.');
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setValidationError('File exceeds 3 MB limit. Please upload a smaller PDF or compressed image.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (inputMode === 'file') {
      if (!selectedFile) {
        setValidationError('Please select a PDF or note image to analyze.');
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        const result = String(reader.result || '');
        const base64Data = result.includes(',') ? result.split(',')[1] : result;
        await onGenerateStudy({
          inputType: 'file',
          fileName: selectedFile.name,
          mimeType: selectedFile.type,
          base64Data,
          title: title.trim() || undefined,
        });
      };
      reader.onerror = () => {
        setValidationError('Could not read the selected file.');
      };
      reader.readAsDataURL(selectedFile);
    } else {
      const clean = textInput.trim();
      if (clean.length < 30) {
        setValidationError('Please enter at least 30 characters of lecture notes or study text.');
        return;
      }
      await onGenerateStudy({
        inputType: 'text',
        text: clean,
        title: title.trim() || undefined,
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-violet-900 text-white p-7 sm:p-10 shadow-xl shadow-indigo-950/15">
        <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-100 backdrop-blur-md border border-white/15 mb-4">
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
            <span>Track 02 • Study Flow Adaptive AI Engine</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl text-white leading-tight">
            Study Smarter. Revise Faster. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-teal-200 to-emerald-200">
              Learn In Your Language.
            </span>
          </h1>

          <p className="mt-3 text-sm sm:text-base text-indigo-100/90 leading-relaxed max-w-xl">
            Upload messy PDFs, handwritten notes, or lecture texts to unlock instant Smart Notes, adaptive Flashcards, interactive Quizzes, Exam Rescue Schedules, and downloadable <strong>English, Hindi & Odia audio</strong>.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-indigo-200">
            <span className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5 text-amber-300" /> Source-Grounded Facts
            </span>
            <span className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-teal-300" /> Time-Boxed Rescue Plan
            </span>
            <span className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-sm">
              <Headphones className="h-3.5 w-3.5 text-violet-300" /> Sarvam Bulbul v3 MP3
            </span>
          </div>
        </div>
      </section>

      {/* Main Grid: Upload Studio + Active Session / Weakness Overview */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Upload Studio */}
        <section className="lg:col-span-7 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-4 ring-indigo-50/50">
                <Upload className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  New Study Session
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  One upload powers Notes, Flashcards, Quiz, Rescue Plan & Audio
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/60 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setInputMode('file');
                  setValidationError('');
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                  inputMode === 'file'
                    ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                PDF / Photo
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputMode('text');
                  setValidationError('');
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                  inputMode === 'text'
                    ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Paste Notes
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="session-title" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Session Topic or Chapter Title <span className="text-[11px] font-normal lowercase text-slate-400">(optional)</span>
              </label>
              <input
                id="session-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Thermodynamics — Unit 2 & Carnot Engine"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-100 transition-all outline-none"
              />
            </div>

            {inputMode === 'file' ? (
              <div>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFileChange(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
                    isDragging
                      ? 'border-indigo-500 bg-indigo-50/70 scale-[0.99]'
                      : selectedFile
                      ? 'border-emerald-300 bg-emerald-50/30 hover:border-emerald-400'
                      : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-indigo-50/30'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                  />

                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
                      selectedFile
                        ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                        : 'bg-indigo-100 text-indigo-600 shadow-sm'
                    }`}
                  >
                    {selectedFile?.type === 'application/pdf' ? (
                      <FileText className="h-7 w-7" />
                    ) : selectedFile ? (
                      <FileCheck2 className="h-7 w-7" />
                    ) : (
                      <Upload className="h-7 w-7" />
                    )}
                  </div>

                  {selectedFile ? (
                    <div className="mt-3">
                      <p className="text-sm font-bold text-slate-900">{selectedFile.name}</p>
                      <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                        {(selectedFile.size / 1024).toFixed(1)} KB • File ready for AI analysis (click to replace)
                      </p>
                    </div>
                  ) : (
                    <div className="mt-3.5 space-y-1">
                      <p className="text-sm font-bold text-slate-800">
                        Drop your PDF or handwritten note photo here
                      </p>
                      <p className="text-xs text-slate-500">
                        Supports <strong className="text-slate-700">PDF, PNG, JPG, WEBP</strong> up to 3 MB
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="study-text" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Lecture Notes or Textbook Excerpt
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setTextInput(SAMPLE_LECTURE_TEXT);
                      if (!title) setTitle('Thermodynamics & Heat Engines');
                      setValidationError('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Load Sample Notes
                  </button>
                </div>
                <textarea
                  id="study-text"
                  rows={7}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Paste your lecture notes, textbook excerpt, formula list, or topic outline here..."
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-100 transition-all outline-none leading-relaxed"
                />
              </div>
            )}

            {(validationError || error) && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3.5 text-xs text-rose-900 shadow-2xs"
              >
                <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-rose-600 mt-0.5" />
                <span className="font-semibold leading-relaxed">{validationError || error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="group relative inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-600/25 transition-all hover:from-indigo-700 hover:to-indigo-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Generating Smart Notes, Flashcards & Quiz...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 transition-transform group-hover:scale-110" />
                  Generate Smart Study Kit
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>
        </section>

        {/* Active Session & Weakness Detection Card */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs flex-1">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-4 ring-teal-50/50">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Weakness Detection
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Mastery telemetry from your practice rounds
                  </p>
                </div>
              </div>
            </div>

            {!activeSession ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                  <BookOpen className="h-7 w-7" />
                </div>
                <p className="text-sm font-bold text-slate-800">
                  No active study session
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-500 leading-relaxed">
                  Upload notes or paste text to generate notes, test yourself with the AI Quiz, and see your live topic mastery telemetry.
                </p>
              </div>
            ) : !analysis.hasPerformanceData ? (
              <div className="py-6">
                <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-indigo-50/30 p-5 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 mb-2">
                    <Compass className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    Awaiting Your First Practice Round
                  </p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Practice the deck or submit a quiz in <strong className="text-indigo-900">{activeSession.title}</strong> to calculate true mastery scores and highlight weak spots.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate('flashcards')}
                      className="rounded-xl bg-white border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
                    >
                      Practice Flashcards
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('quiz')}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm shadow-indigo-600/20 transition-all"
                    >
                      Take AI Quiz
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {/* Score Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100/60 p-3.5 text-center">
                    <div className="text-2xl font-black text-indigo-700">
                      {analysis.overallAccuracy}%
                    </div>
                    <div className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider mt-0.5">
                      Accuracy
                    </div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3.5 text-center">
                    <div className="text-2xl font-black text-slate-900">
                      {analysis.quizAttemptsCount}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                      Quizzes
                    </div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3.5 text-center">
                    <div className="text-2xl font-black text-slate-900">
                      {analysis.flashcardsReviewedCount}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                      Cards Seen
                    </div>
                  </div>
                </div>

                {/* Topic Breakdown Bars */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                    <span>Topic Mastery</span>
                    <span>Performance</span>
                  </div>
                  {analysis.topics.slice(0, 5).map((t) => (
                    <div key={t.topic} className="rounded-xl bg-slate-50/80 border border-slate-100 p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate font-bold text-slate-800">{t.topic}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            t.status === 'weak'
                              ? 'bg-rose-100 text-rose-700'
                              : t.status === 'strong'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {t.accuracy}% • {t.status}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            t.status === 'weak'
                              ? 'bg-rose-500'
                              : t.status === 'strong'
                              ? 'bg-emerald-500'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${Math.max(5, t.accuracy)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {analysis.weakTopics.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('rescue')}
                    className="inline-flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 px-4 py-3 text-xs font-bold text-amber-900 shadow-2xs hover:bg-amber-100/80 transition-all group"
                  >
                    <span>Build Exam Rescue Plan for {analysis.weakTopics.length} weak topic(s)</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Quick Feature Launchers for Active Session */}
      {activeSession && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Continue Studying: {activeSession.title}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Jump straight into any learning module for this active session
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                id: 'notes',
                title: 'Smart Notes',
                meta: `${activeSession.smartNotes?.topics?.length || 0} topics analyzed`,
                badge: 'Read',
                icon: FileText,
                accent: 'border-indigo-100 hover:border-indigo-300 text-indigo-600 bg-indigo-50/70',
              },
              {
                id: 'flashcards',
                title: 'Flashcards',
                meta: `${activeSession.flashcards?.length || 0} cards generated`,
                badge: 'Flip',
                icon: Layers,
                accent: 'border-teal-100 hover:border-teal-300 text-teal-600 bg-teal-50/70',
              },
              {
                id: 'quiz',
                title: 'AI Quiz',
                meta: `${activeSession.quiz?.length || 0} source MCQs`,
                badge: 'Test',
                icon: CheckSquare,
                accent: 'border-emerald-100 hover:border-emerald-300 text-emerald-600 bg-emerald-50/70',
              },
              {
                id: 'rescue',
                title: 'Exam Rescue',
                meta: '30m - 3h revision schedule',
                badge: 'Rescue',
                icon: Clock,
                accent: 'border-amber-100 hover:border-amber-300 text-amber-600 bg-amber-50/70',
              },
              {
                id: 'audio',
                title: 'Audio Tutor',
                meta: 'EN / HI / OR MP3',
                badge: 'Listen',
                icon: Headphones,
                accent: 'border-violet-100 hover:border-violet-300 text-violet-600 bg-violet-50/70',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onNavigate(card.id)}
                  className={`interactive-card flex flex-col justify-between rounded-2xl border bg-white p-4.5 text-left shadow-xs transition-all ${card.accent}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-2xs border border-slate-100">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {card.badge}
                    </span>
                  </div>
                  <div className="mt-4">
                    <div className="text-sm font-bold text-slate-900">{card.title}</div>
                    <div className="mt-0.5 truncate text-xs text-slate-500 font-medium">{card.meta}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Study Sessions */}
      {sessions.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Recent Study Sessions
              </h2>
              <p className="text-xs text-slate-500 font-medium">Reopen previous notes, quiz records and generated plans</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              <span>View all in Library</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.slice(0, 3).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSession(s.id)}
                className={`interactive-card rounded-2xl border p-4.5 text-left transition-all ${
                  activeSession?.id === s.id
                    ? 'border-indigo-300 bg-indigo-50/40 ring-2 ring-indigo-200'
                    : 'border-slate-200/80 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-slate-900">{s.title}</span>
                  {activeSession?.id === s.id && (
                    <span className="shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                      Active
                    </span>
                  )}
                </div>
                <div className="mt-1.5 text-xs text-slate-500 font-medium">
                  {s.subject} • {s.flashcards?.length || 0} cards • {s.quiz?.length || 0} MCQs
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
