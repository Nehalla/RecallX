import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  BookOpen,
  Lightbulb,
  HelpCircle,
  AlertTriangle,
  Bookmark,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  Sparkles,
  Layers,
} from 'lucide-react';

function buildMarkdownExport(session) {
  const notes = session.smartNotes;
  const lines = [
    `# ${session.title}`,
    `**Subject:** ${session.subject}`,
    '',
    '## Chapter Summary',
    notes.chapterSummary || '',
    '',
  ];

  if (notes.topics?.length) {
    lines.push('## Topic-wise Study Notes');
    for (const t of notes.topics) {
      lines.push(`### ${t.name} _(${t.sourceRef || 'Source'})_`);
      if (t.summary) lines.push(t.summary, '');
      if (t.explanation) lines.push(t.explanation, '');
      if (t.definitions?.length) {
        lines.push('**Definitions:**');
        t.definitions.forEach((d) => lines.push(`- **${d.term}:** ${d.definition}`));
        lines.push('');
      }
      if (t.formulas?.length) {
        lines.push('**Formulas:**');
        t.formulas.forEach((f) => lines.push(`- \`${f}\``));
        lines.push('');
      }
      if (t.keyPoints?.length) {
        lines.push('**Key Points:**');
        t.keyPoints.forEach((k) => lines.push(`- ${k}`));
        lines.push('');
      }
    }
  }

  if (notes.potentialExamQuestions?.length) {
    lines.push('## Inferred Potential Exam Questions');
    notes.potentialExamQuestions.forEach((q, idx) => {
      lines.push(`${idx + 1}. **[${q.topic}]** ${q.question}`);
      if (q.hint) lines.push(`   - *Hint:* ${q.hint}`);
    });
  }

  return lines.join('\n');
}

export default function SmartNotesView({ session }) {
  const [copied, setCopied] = useState(false);
  const [collapsedTopics, setCollapsedTopics] = useState({});

  if (!session) return null;

  if (session.documentStatus === 'unreadable') {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-10 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 mb-3">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Document Could Not Be Read
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-700 leading-relaxed font-medium">
          {session.unreadableReason ||
            'The uploaded file appeared blank, corrupted, or too blurry to extract reliable study notes.'}
        </p>
      </div>
    );
  }

  const notes = session.smartNotes || {};

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownExport(session));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  const handleDownload = () => {
    const md = buildMarkdownExport(session);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleTopicCollapse = (id) => {
    setCollapsedTopics((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 border border-indigo-100">
              {session.subject}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-100">
              <FileCheck2 className="h-3.5 w-3.5" /> Source Grounded
            </span>
          </div>
          <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {session.title}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-all active:scale-95"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-slate-500" />}
            {copied ? 'Copied to Clipboard' : 'Copy Notes'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-95"
          >
            <Download className="h-4 w-4" />
            Download .md
          </button>
        </div>
      </div>

      {session.documentStatus === 'partially_readable' && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-4 text-xs text-amber-900 shadow-2xs">
          <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-amber-600 mt-0.5" />
          <span className="leading-relaxed">
            <strong>Partial Readability Notice:</strong>{' '}
            {session.unreadableReason || 'Some portions of the uploaded material were unclear.'}
          </span>
        </div>
      )}

      {/* Chapter Summary */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <BookOpen className="h-4 w-4" />
          </div>
          <span>Chapter Summary</span>
        </div>
        <p className="text-sm leading-relaxed text-slate-700 font-normal whitespace-pre-line bg-slate-50/70 p-4 rounded-2xl border border-slate-100">
          {notes.chapterSummary}
        </p>
      </section>

      {/* Important Concepts */}
      {notes.importantConcepts?.length > 0 && (
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Lightbulb className="h-4 w-4" />
            </div>
            <span>High-Yield Concepts</span>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {notes.importantConcepts.map((item, idx) => (
              <div key={idx} className="interactive-card rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50/80 p-4.5 shadow-2xs">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{item.concept}</h3>
                  <span className="shrink-0 rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 border border-indigo-100/60">
                    {item.sourceRef}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 font-medium">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Topic-wise Explanations */}
      {notes.topics?.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Topic-wise Study Breakdown
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              {notes.topics.length} topics extracted
            </span>
          </div>

          {notes.topics.map((topic, idx) => {
            const isCollapsed = Boolean(collapsedTopics[topic.id || idx]);
            return (
              <div
                key={topic.id || idx}
                className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs space-y-4 transition-all"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                      {idx + 1}
                    </span>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {topic.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 border border-slate-200/60">
                      <Bookmark className="h-3 w-3 text-slate-400" /> {topic.sourceRef || 'Source material'}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleTopicCollapse(topic.id || idx)}
                      aria-label={isCollapsed ? `Expand ${topic.name}` : `Collapse ${topic.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                    >
                      {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {!isCollapsed && (
                  <>
                    {topic.summary && (
                      <p className="text-xs font-semibold text-indigo-950 bg-indigo-50/80 border border-indigo-100/70 rounded-2xl px-4 py-3 leading-relaxed">
                        {topic.summary}
                      </p>
                    )}

                    {topic.explanation && (
                      <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line font-normal">
                        {topic.explanation}
                      </p>
                    )}

                    {topic.definitions?.length > 0 && (
                      <div className="pt-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Key Definitions
                        </div>
                        <dl className="grid gap-2.5 sm:grid-cols-2">
                          {topic.definitions.map((d, i) => (
                            <div key={i} className="rounded-xl bg-slate-50/80 p-3.5 border border-slate-200/60">
                              <dt className="text-xs font-bold text-slate-900">{d.term}</dt>
                              <dd className="mt-1 text-xs text-slate-600 font-medium leading-relaxed">{d.definition}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    {topic.formulas?.length > 0 && (
                      <div className="pt-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Formulas & Equations
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {topic.formulas.map((f, i) => (
                            <code
                              key={i}
                              className="rounded-xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 to-violet-50 px-3.5 py-2 text-xs font-bold text-indigo-900 shadow-2xs"
                            >
                              {f}
                            </code>
                          ))}
                        </div>
                      </div>
                    )}

                    {topic.keyPoints?.length > 0 && (
                      <div className="pt-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Revision Checklist
                        </div>
                        <ul className="grid gap-1.5 sm:grid-cols-2 text-xs text-slate-700 font-medium">
                          {topic.keyPoints.map((kp, i) => (
                            <li key={i} className="flex items-start gap-2 bg-slate-50/60 p-2.5 rounded-xl border border-slate-100">
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                              <span className="leading-snug">{kp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Potential Exam Questions (Clearly marked as Inferred Recommendations) */}
      {notes.potentialExamQuestions?.length > 0 && (
        <section className="rounded-3xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/60 via-violet-50/30 to-white p-6 sm:p-7 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-2xs">
                <HelpCircle className="h-4.5 w-4.5" />
              </div>
              <span>Potential Examination Questions</span>
            </div>
            <span className="rounded-full bg-indigo-100/90 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-indigo-800">
              Inferred Exam Recommendations (AI-Suggested)
            </span>
          </div>
          <div className="space-y-3">
            {notes.potentialExamQuestions.map((q, idx) => (
              <div key={idx} className="interactive-card rounded-2xl border border-indigo-100 bg-white p-4.5 shadow-2xs">
                <div className="flex items-center justify-between text-xs font-bold text-indigo-600">
                  <span>Topic: {q.topic}</span>
                  <span className="text-[11px] font-semibold text-slate-400">Exam Target</span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-slate-900 leading-snug">
                  Q{idx + 1}. {q.question}
                </div>
                {q.hint && (
                  <div className="mt-2 text-xs text-slate-600 font-medium bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <strong className="text-slate-800">Answer Focus:</strong> {q.hint}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
