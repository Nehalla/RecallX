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

  if (!session) return null;

  if (session.documentStatus === 'unreadable') {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" />
        <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
          Document Could Not Be Read
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-700">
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
      // Clipboard fallback not needed if denied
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

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              {session.subject}
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              Source-Grounded Notes
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
            {session.title}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy Notes'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            Download .md
          </button>
        </div>
      </div>

      {session.documentStatus === 'partially_readable' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <span>
            <strong>Partial Readability Notice:</strong>{' '}
            {session.unreadableReason || 'Some portions of the uploaded material were unclear.'}
          </span>
        </div>
      )}

      {/* Chapter Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <BookOpen className="h-4.5 w-4.5 text-indigo-600" />
          Chapter Summary
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
          {notes.chapterSummary}
        </p>
      </section>

      {/* Important Concepts */}
      {notes.importantConcepts?.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-4">
            <Lightbulb className="h-4.5 w-4.5 text-teal-600" />
            Key Concepts
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {notes.importantConcepts.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{item.concept}</h3>
                  <span className="shrink-0 rounded bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500 border border-slate-200">
                    {item.sourceRef}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Topic-wise Explanations */}
      {notes.topics?.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Topic-wise Breakdown
          </h2>
          {notes.topics.map((topic, idx) => (
            <div
              key={topic.id || idx}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  {idx + 1}. {topic.name}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  <Bookmark className="h-3 w-3" /> {topic.sourceRef || 'Source material'}
                </span>
              </div>

              {topic.summary && (
                <p className="text-sm font-medium text-indigo-900 bg-indigo-50/60 rounded-xl px-4 py-3">
                  {topic.summary}
                </p>
              )}

              {topic.explanation && (
                <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                  {topic.explanation}
                </p>
              )}

              {topic.definitions?.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Definitions
                  </div>
                  <dl className="grid gap-2 sm:grid-cols-2">
                    {topic.definitions.map((d, i) => (
                      <div key={i} className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                        <dt className="text-xs font-bold text-slate-900">{d.term}</dt>
                        <dd className="mt-1 text-xs text-slate-600">{d.definition}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {topic.formulas?.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Formulas & Equations
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {topic.formulas.map((f, i) => (
                      <code
                        key={i}
                        className="rounded-lg border border-indigo-200 bg-indigo-50/60 px-3 py-1.5 text-xs font-semibold text-indigo-900"
                      >
                        {f}
                      </code>
                    ))}
                  </div>
                </div>
              )}

              {topic.keyPoints?.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Key Points
                  </div>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                    {topic.keyPoints.map((kp, i) => (
                      <li key={i}>{kp}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Potential Exam Questions (Clearly marked as Inferred Recommendations) */}
      {notes.potentialExamQuestions?.length > 0 && (
        <section className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <HelpCircle className="h-4.5 w-4.5 text-indigo-600" />
              Potential Examination Questions
            </div>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
              Inferred Exam Recommendations (AI-Suggested)
            </span>
          </div>
          <div className="space-y-3">
            {notes.potentialExamQuestions.map((q, idx) => (
              <div key={idx} className="rounded-xl border border-indigo-100 bg-white p-4">
                <div className="text-xs font-semibold text-indigo-600">{q.topic}</div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  Q{idx + 1}. {q.question}
                </div>
                {q.hint && (
                  <div className="mt-1.5 text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Answer Focus:</span> {q.hint}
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
