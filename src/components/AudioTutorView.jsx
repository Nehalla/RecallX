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
} from 'lucide-react';
import { generateAudioTutor } from '../lib/api';
import { getCachedAudio, saveCachedAudio } from '../lib/storage';

const LANGUAGES = [
  { code: 'en-IN', label: 'English', sub: 'Indian English' },
  { code: 'hi-IN', label: 'हिन्दी — Hindi', sub: 'Translated + Bulbul v3' },
  { code: 'od-IN', label: 'ଓଡ଼ିଆ — Odia', sub: 'Translated + Bulbul v3' },
];

const DURATIONS = [
  { minutes: 1, label: '1-minute quick revision' },
  { minutes: 3, label: '3-minute standard revision' },
  { minutes: 5, label: '5-minute detailed revision' },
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
  const [audioData, setAudioData] = useState(null); // { audioBase64, mimeType, fileExtension, transcript }
  const [fallbackTranscript, setFallbackTranscript] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [actualDuration, setActualDuration] = useState(0);

  const audioRef = useRef(null);

  // Load cached audio when session / language / duration changes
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

  // Create/revoke ObjectURL for HTML5 audio player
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
      {/* Controls Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Multilingual Audio Tutor
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Powered by Gemini narration + Sarvam AI translation & Bulbul v3 speech synthesis. Listen online or download MP3 for offline revision.
          </p>
        </div>

        {/* Language Selection */}
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            1. Select Language
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleLanguageChange(lang.code)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  language === lang.code
                    ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="text-sm font-bold text-slate-900">{lang.label}</div>
                <div className="mt-0.5 text-[11px] text-slate-500">{lang.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Duration Selection */}
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            2. Approximate Target Duration
          </div>
          <div className="flex flex-wrap gap-2.5">
            {DURATIONS.map((d) => (
              <button
                key={d.minutes}
                type="button"
                onClick={() => handleDurationChange(d.minutes)}
                className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                  durationMinutes === d.minutes
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleGenerate(false)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                Generating script & synthesizing audio...
              </>
            ) : (
              <>
                <Sparkles className="h-4.5 w-4.5" />
                Generate Audio
              </>
            )}
          </button>

          {audioData && !isLoading && (
            <button
              type="button"
              onClick={() => handleGenerate(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" /> Regenerate
            </button>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => handleGenerate(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        )}
      </div>

      {/* Audio Player */}
      {audioUrl && (
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-6 space-y-4">
          <audio
            ref={audioRef}
            src={audioUrl}
            onLoadedMetadata={(e) => setActualDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
            onEnded={() => setIsPlaying(false)}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Headphones className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {LANGUAGES.find((l) => l.code === language)?.label} Audio Summary
                </div>
                <div className="text-xs text-slate-600">
                  Actual duration: <strong>{formatTime(actualDuration)}</strong> (target ~{durationMinutes} min)
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              Download MP3
            </button>
          </div>

          {/* Controls + Seek Bar */}
          <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 border border-indigo-100">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isPlaying ? <Pause className="h-4.5 w-4.5" /> : <Play className="h-4.5 w-4.5 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay audio"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <span className="w-10 text-right text-xs font-medium text-slate-500">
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
              className="h-2 flex-1 cursor-pointer accent-indigo-600"
            />

            <span className="w-10 text-xs font-medium text-slate-500">
              {formatTime(actualDuration)}
            </span>
          </div>
        </section>
      )}

      {/* Narration Transcript */}
      {visibleTranscript && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-base font-bold text-slate-900">
            Narration Transcript ({LANGUAGES.find((l) => l.code === language)?.label})
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
            {visibleTranscript}
          </p>
        </section>
      )}
    </div>
  );
}
