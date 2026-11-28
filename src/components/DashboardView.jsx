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
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Study Smarter. Revise Faster.
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload lecture PDFs, handwritten notes, or text to generate structured notes, adaptive flashcards, quizzes, exam rescue plans, and English/Hindi/Odia audio.
          </p>
        </div>
      </div>

      {/* Main Grid: Upload Studio + Active Session / Weakness Overview */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upload Studio */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Upload className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  New Study Session
                </h2>
                <p className="text-xs text-slate-500">
                  One upload powers Notes, Flashcards, Quiz, Rescue Plan & Audio
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setInputMode('file');
                  setValidationError('');
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  inputMode === 'file'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                PDF / Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputMode('text');
                  setValidationError('');
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  inputMode === 'text'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Paste Text
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="session-title" className="block text-xs font-semibold text-slate-700">
                Topic or Chapter Title <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="session-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Thermodynamics — Unit 2"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {inputMode === 'file' ? (
              <div>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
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
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                  />
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                    {selectedFile?.type === 'application/pdf' ? (
                      <FileText className="h-6 w-6" />
                    ) : (
                      <ImageIcon className="h-6 w-6" />
                    )}
                  </div>
                  {selectedFile ? (
                    <div className="mt-3">
                      <p className="text-sm font-semibold text-slate-900">{selectedFile.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {(selectedFile.size / 1024).toFixed(1)} KB • Click to replace
                      </p>
                    </div>
                  ) : (
                    <div className="mt-3">
                      <p className="text-sm font-semibold text-slate-800">
                        Drop your PDF or handwritten note photo here
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Supports PDF, PNG, JPG, WEBP up to 3 MB
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="study-text" className="block text-xs font-semibold text-slate-700">
                    Lecture Notes or Textbook Excerpt
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setTextInput(SAMPLE_LECTURE_TEXT);
                      if (!title) setTitle('Thermodynamics & Heat Engines');
                      setValidationError('');
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Load sample notes
                  </button>
                </div>
                <textarea
                  id="study-text"
                  rows={7}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Paste your lecture notes, definitions, or chapter text here..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}

            {(validationError || error) && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{validationError || error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Analyzing material & building study kit...
                </>
              ) : (
                <>
                  <Sparkles className="h-4.5 w-4.5" />
                  Generate Smart Study Kit
                </>
              )}
            </button>
          </form>
        </section>

        {/* Active Session & Weakness Detection Card */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex-1">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                  <TrendingUp className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Weakness Detection
                  </h2>
                  <p className="text-xs text-slate-500">
                    Live accuracy from your quizzes & flashcards
                  </p>
                </div>
              </div>
            </div>

            {!activeSession ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <BookOpen className="h-9 w-9 text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No active study session
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-500">
                  Upload notes or paste text on the left to unlock Smart Notes, Flashcards, Quiz, and Weakness Detection.
                </p>
              </div>
            ) : !analysis.hasPerformanceData ? (
              <div className="py-6">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                  <p className="text-sm font-semibold text-slate-800">
                    Waiting for your first practice round
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Complete a Quiz or review Flashcards in <span className="font-semibold text-slate-700">{activeSession.title}</span> to see real topic accuracy and weak-spot alerts.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('flashcards')}
                      className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Practice Flashcards
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('quiz')}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Take AI Quiz
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3 text-center">
                    <div className="text-lg font-bold text-indigo-700">
                      {analysis.overallAccuracy}%
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">Accuracy</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 text-center">
                    <div className="text-lg font-bold text-slate-900">
                      {analysis.quizAttemptsCount}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">Quizzes</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 text-center">
                    <div className="text-lg font-bold text-slate-900">
                      {analysis.flashcardsReviewedCount}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">Cards Seen</div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-700">Topic Mastery</div>
                  {analysis.topics.slice(0, 5).map((t) => (
                    <div key={t.topic} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate font-medium text-slate-700">{t.topic}</span>
                        <span
                          className={`font-semibold ${
                            t.status === 'weak'
                              ? 'text-rose-600'
                              : t.status === 'strong'
                              ? 'text-emerald-600'
                              : 'text-amber-600'
                          }`}
                        >
                          {t.accuracy}% ({t.status})
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            t.status === 'weak'
                              ? 'bg-rose-500'
                              : t.status === 'strong'
                              ? 'bg-emerald-500'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${Math.max(4, t.accuracy)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {analysis.weakTopics.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('rescue')}
                    className="inline-flex w-full items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    <span>Build Exam Rescue Plan for {analysis.weakTopics.length} weak topic(s)</span>
                    <ArrowRight className="h-4 w-4" />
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
          <h2 className="font-display text-base font-bold text-slate-900 mb-3">
            Continue Studying: {activeSession.title}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                id: 'notes',
                title: 'Smart Notes',
                meta: `${activeSession.smartNotes?.topics?.length || 0} topics`,
                icon: FileText,
                color: 'text-indigo-600 bg-indigo-50',
              },
              {
                id: 'flashcards',
                title: 'Flashcards',
                meta: `${activeSession.flashcards?.length || 0} cards`,
                icon: Layers,
                color: 'text-teal-600 bg-teal-50',
              },
              {
                id: 'quiz',
                title: 'AI Quiz',
                meta: `${activeSession.quiz?.length || 0} MCQs`,
                icon: CheckSquare,
                color: 'text-emerald-600 bg-emerald-50',
              },
              {
                id: 'rescue',
                title: 'Exam Rescue',
                meta: 'Timed revision plan',
                icon: Clock,
                color: 'text-amber-600 bg-amber-50',
              },
              {
                id: 'audio',
                title: 'Audio Tutor',
                meta: 'EN / HI / OR MP3',
                icon: Headphones,
                color: 'text-violet-600 bg-violet-50',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onNavigate(card.id)}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-indigo-300 hover:shadow-sm"
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900">{card.title}</div>
                    <div className="truncate text-xs text-slate-500">{card.meta}</div>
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
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Recent Study Sessions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all in Library
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.slice(0, 3).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSession(s.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  activeSession?.id === s.id
                    ? 'border-indigo-400 bg-indigo-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-slate-900">{s.title}</span>
                  {activeSession?.id === s.id && (
                    <span className="shrink-0 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                      Active
                    </span>
                  )}
                </div>
                <div className="mt-1 text-xs text-slate-500">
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
