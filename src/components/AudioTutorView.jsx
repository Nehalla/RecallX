import React, { useState, useRef, useEffect } from 'react';
import {
  Headphones,
  Play,
  Pause,
  RotateCcw,
  Download,
  Sparkles,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Globe,
  Radio,
  Volume2,
} from 'lucide-react';
import { generateAudioTutor } from '../lib/api';
import { getCachedAudio, saveCachedAudio } from '../lib/storage';

const LANGUAGES = [
  { code: 'en-IN', label: 'English', native: 'Indian English', flag: '🇮🇳' },
  { code: 'hi-IN', label: 'हिन्दी — Hindi', native: 'Sarvam Translate + Bulbul v3', flag: '🇮🇳' },
  { code: 'od-IN', label: 'ଓଡ଼ିଆ — Odia', native: 'Sarvam Translate + Bulbul v3', flag: '🇮🇳' },
];

const DURATIONS = [
  { minutes: 1, label: '1-min Quick Sprint', desc: '~130 words' },
  { minutes: 3, label: '3-min Standard Recap', desc: '~380 words' },
  { minutes: 5, label: '5-min Deep Revision', desc: '~620 words' },
];

function formatTime(secs) {
  if (!Number.isFinite(secs) || secs < 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function AudioTutorView({ session, prefs, onUpdatePrefs }) {
  const [language, setLanguage] = useState(prefs?.preferredLanguage || 'en-IN');
  const [durationMinutes, setDurationMinutes] = useState(prefs?.preferredDuration || 3);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [audioData, setAudioData] = useState(null);
  const [fallbackTranscript, setFallbackTranscript] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [actualDuration, setActualDuration] = useState(0);

  const audioRef = useRef(null);

  useEffect(() => {
    let active = true;
    setError('');
    setFallbackTranscript('');
    setIsPlaying(false);
    setCurrentTime(0);
    setActualDuration(0);

    if (!session?.id) return;
    getCachedAudio(session.id, language, durationMinutes).then((cached) => {
      if (!active) return;
      if (cached?.audioBase64) {
        setAudioData(cached);
      } else {
        setAudioData(null);
      }
    });

    return () => {
      active = false;
    };
  }, [session?.id, language, durationMinutes]);

  useEffect(() => {
    if (!audioData?.audioBase64) {
      setAudioUrl('');
      return;
    }
    const byteChars = atob(audioData.audioBase64);
    const bytes = new Uint8Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) {
      bytes[i] = byteChars.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: audioData.mimeType || 'audio/mpeg' });
    const url = URL.createObjectURL(blob);
    setAudioUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [audioData]);

  if (!session) return null;

  const handleLanguageChange = (code) => {
    setLanguage(code);
    onUpdatePrefs({ ...prefs, preferredLanguage: code });
  };

  const handleDurationChange = (mins) => {
    setDurationMinutes(mins);
    onUpdatePrefs({ ...prefs, preferredDuration: mins });
  };

  const handleGenerate = async (forceRefresh = false) => {
    setError('');
    setFallbackTranscript('');
    setIsPlaying(false);

    if (!forceRefresh) {
      const cached = await getCachedAudio(session.id, language, durationMinutes);
      if (cached?.audioBase64) {
        setAudioData(cached);
        return;
      }
    }

    setIsLoading(true);
    try {
      const result = await generateAudioTutor({
        language,
        durationMinutes,
        title: session.title,
        smartNotes: session.smartNotes,
      });
      setAudioData(result);
      await saveCachedAudio(session.id, language, durationMinutes, result);
    } catch (err) {
      setError(err.message || 'Audio generation failed.');
      if (err.payload?.transcript) {
        setFallbackTranscript(err.payload.transcript);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.play();
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    el.play();
    setIsPlaying(true);
  };

  const handleSeek = (e) => {
    const el = audioRef.current;
    if (!el) return;
    const nextTime = Number(e.target.value);
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleDownload = () => {
    if (!audioUrl || !audioData) return;
    const a = document.createElement('a');
    a.href = audioUrl;
    const slug = session.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.download = `${slug}-${language}.${audioData.fileExtension || 'mp3'}`;
    a.click();
  };

  const visibleTranscript = audioData?.transcript || fallbackTranscript;

  return (
    <div className="space-y-6">
      {/* Podcast Controls Studio */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700 border border-violet-100">
              Regional Audio Tutor
            </span>
            <span className="text-xs font-medium text-slate-500">
              Sarvam AI Translation & Bulbul v3 TTS
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Multilingual Audio Tutor
          </h1>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Listen to conversational revision scripts or download MP3s for offline examination preparation.
          </p>
        </div>

        {/* 1. Language Selection Cards */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" /> 1. Target Learning Language
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {LANGUAGES.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`interactive-card rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600 shadow-sm'
                      : 'border-slate-200/80 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-extrabold text-slate-900">{lang.label}</span>
                    <span className="text-lg">{lang.flag}</span>
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-500">{lang.native}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Duration Selection Cards */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5" /> 2. Target Revision Length
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {DURATIONS.map((d) => {
              const isSelected = durationMinutes === d.minutes;
              return (
                <button
                  key={d.minutes}
                  type="button"
                  onClick={() => handleDurationChange(d.minutes)}
                  className={`interactive-card rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600 shadow-sm'
                      : 'border-slate-200/80 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-extrabold text-slate-900">{d.label}</div>
                  <div className="mt-0.5 text-xs text-slate-500 font-medium">{d.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleGenerate(false)}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-600/25 hover:from-indigo-700 hover:to-violet-700 transition-all active:scale-95 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                Translating & Synthesizing Bulbul v3 MP3...
              </>
            ) : (
              <>
                <Sparkles className="h-4.5 w-4.5" />
                Generate Audio Summary
              </>
            )}
          </button>

          {audioData && !isLoading && (
            <button
              type="button"
              onClick={() => handleGenerate(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-all active:scale-95"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Regenerate Audio
            </button>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-900 shadow-2xs sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-rose-600 mt-0.5" />
              <span className="font-semibold leading-relaxed">{error}</span>
            </div>
            <button
              type="button"
              onClick={() => handleGenerate(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 font-bold text-white hover:bg-rose-700 transition-all"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        )}
      </div>

      {/* Modern Player Card */}
      {audioUrl && (
        <section className="relative overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 text-white p-7 sm:p-8 shadow-xl shadow-indigo-950/20 space-y-5">
          <audio
            ref={audioRef}
            src={audioUrl}
            onLoadedMetadata={(e) => setActualDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
            onEnded={() => setIsPlaying(false)}
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-white/10 text-white backdrop-blur-md border border-white/15 shadow-md">
                <Volume2 className="h-6 w-6 text-indigo-300" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-indigo-300">
                  Sarvam Bulbul v3 • Audio Track
                </div>
                <div className="font-display text-lg sm:text-xl font-extrabold text-white">
                  {LANGUAGES.find((l) => l.code === language)?.label} Summary
                </div>
                <div className="text-xs text-indigo-200/80 mt-0.5 font-medium">
                  Actual Audio Duration: <strong>{formatTime(actualDuration)}</strong> (target ~{durationMinutes} min)
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all active:scale-95"
            >
              <Download className="h-4 w-4" />
              Download MP3 File
            </button>
          </div>

          {/* Controls + Player Bar */}
          <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 backdrop-blur-md p-4 border border-white/15">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-indigo-950 hover:bg-indigo-50 shadow-md transition-transform active:scale-95"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay audio"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <span className="w-12 text-right text-xs font-bold text-indigo-200">
              {formatTime(currentTime)}
            </span>

            <input
              type="range"
              min={0}
              max={actualDuration || 0}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Seek audio position"
              className="h-2 flex-1 cursor-pointer accent-indigo-400 bg-white/20 rounded-lg"
            />

            <span className="w-12 text-xs font-bold text-indigo-200">
              {formatTime(actualDuration)}
            </span>
          </div>
        </section>
      )}

      {/* Narration Transcript */}
      {visibleTranscript && (
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Narration Transcript ({LANGUAGES.find((l) => l.code === language)?.label})
            </h2>
            <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md">
              Synchronized Script
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-700 font-normal whitespace-pre-line bg-slate-50/70 p-4.5 rounded-2xl border border-slate-100">
            {visibleTranscript}
          </p>
        </section>
      )}
    </div>
  );
}
