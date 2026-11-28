import React, { useState, useEffect, useMemo } from 'react';
import { Menu, Sparkles } from 'lucide-react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import SmartNotesView from './components/SmartNotesView';
import FlashcardsView from './components/FlashcardsView';
import QuizView from './components/QuizView';
import AudioTutorView from './components/AudioTutorView';
import ExamRescueView from './components/ExamRescueView';
import LibraryView from './components/LibraryView';
import { fetchHealth, generateStudySession } from './lib/api';
import { computeWeaknessAnalysis } from './lib/analytics';
import {
  listSessions,
  saveSession,
  deleteSessionById,
  getActiveSessionId,
  setActiveSessionId,
  getPreferences,
  savePreferences,
} from './lib/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [health, setHealth] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [activeId, setActiveId] = useState(getActiveSessionId());
  const [prefs, setPrefs] = useState(getPreferences());
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState('');

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth({ ok: false }));

    listSessions()
      .then((items) => {
        setSessions(items);
        if (items.length > 0 && !items.some((s) => s.id === getActiveSessionId())) {
          setActiveId(items[0].id);
          setActiveSessionId(items[0].id);
        }
      })
      .catch((err) => console.error('Failed to load sessions:', err));
  }, []);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeId) || null,
    [sessions, activeId]
  );

  const analysis = useMemo(
    () => computeWeaknessAnalysis(activeSession),
    [activeSession]
  );

  const persistUpdatedSession = async (updated) => {
    const saved = await saveSession(updated);
    setSessions((prev) => {
      const exists = prev.some((s) => s.id === saved.id);
      const next = exists
        ? prev.map((s) => (s.id === saved.id ? saved : s))
        : [saved, ...prev];
      return next.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    });
    return saved;
  };

  const handleGenerateStudy = async (payload) => {
    setGenError('');
    setIsGenerating(true);
    try {
      const result = await generateStudySession(payload);
      const newSession = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        title: result.title,
        subject: result.subject,
        documentStatus: result.documentStatus,
        unreadableReason: result.unreadableReason || '',
        smartNotes: result.smartNotes,
        flashcards: result.flashcards,
        quiz: result.quiz,
        flashcardStats: {},
        quizAttempts: [],
        rescuePlan: null,
      };
      const saved = await persistUpdatedSession(newSession);
      setActiveId(saved.id);
      setActiveSessionId(saved.id);
      setActiveTab('notes');
    } catch (err) {
      setGenError(err.message || 'Failed to generate study session.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateFlashcard = async (cardId, status) => {
    if (!activeSession) return;
    const prevStat = activeSession.flashcardStats?.[cardId] || {
      knownCount: 0,
      needsRevisionCount: 0,
    };
    const updated = {
      ...activeSession,
      flashcardStats: {
        ...activeSession.flashcardStats,
        [cardId]: {
          knownCount: prevStat.knownCount + (status === 'known' ? 1 : 0),
          needsRevisionCount:
            prevStat.needsRevisionCount + (status === 'needs_revision' ? 1 : 0),
          lastStatus: status,
          updatedAt: new Date().toISOString(),
        },
      },
    };
    await persistUpdatedSession(updated);
  };

  const handleSaveQuizAttempt = async (attempt) => {
    if (!activeSession) return;
    const updated = {
      ...activeSession,
      quizAttempts: [...(activeSession.quizAttempts || []), attempt],
    };
    await persistUpdatedSession(updated);
  };

  const handleSaveRescuePlan = async (rescuePlan) => {
    if (!activeSession) return;
    const updated = {
      ...activeSession,
      rescuePlan,
    };
    await persistUpdatedSession(updated);
  };

  const handleSelectSession = (id, goToNotes = false) => {
    setActiveId(id);
    setActiveSessionId(id);
    if (goToNotes) setActiveTab('notes');
  };

  const handleDeleteSession = async (id) => {
    await deleteSessionById(id);
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (activeId === id) {
        const nextId = remaining[0]?.id || null;
        setActiveId(nextId);
        setActiveSessionId(nextId);
        if (!nextId) setActiveTab('dashboard');
      }
      return remaining;
    });
  };

  const handleUpdatePrefs = (nextPrefs) => {
    setPrefs(nextPrefs);
    savePreferences(nextPrefs);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeSession={activeSession}
        health={health}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-display text-base font-bold text-slate-900">RecallX</span>
          </div>
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              activeSession={activeSession}
              sessions={sessions}
              analysis={analysis}
              isGenerating={isGenerating}
              error={genError}
              onGenerateStudy={handleGenerateStudy}
              onNavigate={setActiveTab}
              onSelectSession={(id) => handleSelectSession(id, false)}
            />
          )}
          {activeTab === 'notes' && <SmartNotesView session={activeSession} />}
          {activeTab === 'flashcards' && (
            <FlashcardsView
              session={activeSession}
              analysis={analysis}
              onUpdateFlashcard={handleUpdateFlashcard}
            />
          )}
          {activeTab === 'quiz' && (
            <QuizView
              session={activeSession}
              onSaveQuizAttempt={handleSaveQuizAttempt}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'audio' && (
            <AudioTutorView
              session={activeSession}
              prefs={prefs}
              onUpdatePrefs={handleUpdatePrefs}
            />
          )}
          {activeTab === 'rescue' && (
            <ExamRescueView
              session={activeSession}
              analysis={analysis}
              onSaveRescuePlan={handleSaveRescuePlan}
            />
          )}
          {activeTab === 'library' && (
            <LibraryView
              sessions={sessions}
              activeSessionId={activeId}
              onSelectSession={handleSelectSession}
              onDeleteSession={handleDeleteSession}
              onNavigate={setActiveTab}
            />
          )}
        </main>
      </div>
    </div>
  );
}
