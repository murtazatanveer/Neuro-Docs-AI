import { useState } from "react";
import {
  ArrowLeftRight,
  FileSearch,
  GitCompare,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

const SCORE_LEVELS = [
  {
    min: 75,
    label: "Highly similar",
    message:
      "These documents overlap heavily at the section level and likely share the same core content.",
  },
  {
    min: 55,
    label: "Strong overlap",
    message:
      "A large share of both documents conveys related ideas, with some distinct sections.",
  },
  {
    min: 35,
    label: "Moderate overlap",
    message:
      "The documents share some meaningful sections, but each also contains distinct material.",
  },
  {
    min: 15,
    label: "Limited overlap",
    message:
      "Only a few sections are closely related; most of the content is different.",
  },
  {
    min: 0,
    label: "Mostly different",
    message:
      "The documents appear largely unrelated at the section level.",
  },
];

function scoreLevel(score) {
  return (
    SCORE_LEVELS.find((level) => score >= level.min) ??
    SCORE_LEVELS[SCORE_LEVELS.length - 1]
  );
}

function formatScore(score) {
  const safe = Number.isFinite(score) ? score : 0;
  return Number.isInteger(safe) ? String(safe) : safe.toFixed(1);
}

function SectionText({ label, text, expanded }) {
  return (
    <div className="min-w-0 rounded-xl border border-border-default bg-bg-light p-3">
      <div className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
        <p className="truncate text-[11px] font-semibold text-primary">
          {label}
        </p>
      </div>
      <p
        className={`mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-text-secondary ${
          expanded ? "" : "line-clamp-4"
        }`}
      >
        {text || "No text available."}
      </p>
    </div>
  );
}

function MatchCard({ match, index }) {
  const [expanded, setExpanded] = useState(false);
  const percentage = Math.max(
    0,
    Math.min(100, Number(match.similarityPercentage) || 0),
  );

  const sourceText = match.sourceText || "";
  const targetText = match.targetText || "";
  const isLong = sourceText.length > 320 || targetText.length > 320;

  return (
    <article className="rounded-xl border border-border-default bg-card p-3.5 sm:p-4 shadow-brand-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-6 h-6 rounded-lg bg-forest text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
            {index + 1}
          </span>
          <div className="flex items-center gap-1.5 min-w-0">
            <ArrowLeftRight className="w-3.5 h-3.5 text-text-light shrink-0" />
            <span className="truncate text-xs font-medium text-text-secondary">
              {match.sourceDocName || "Source"} →{" "}
              {match.targetDocName || "Target"}
            </span>
          </div>
        </div>

        <span className="shrink-0 rounded-full bg-primary-fade border border-primary/20 px-2 py-0.5 text-[11px] font-semibold text-primary tabular-nums">
          {percentage.toFixed(1)}% match
        </span>
      </div>

      <div className="mt-2.5 h-1.5 rounded-full bg-bg-gray overflow-hidden">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <SectionText
          label={match.sourceDocName || "Source section"}
          text={sourceText}
          expanded={expanded}
        />
        <SectionText
          label={match.targetDocName || "Target section"}
          text={targetText}
          expanded={expanded}
        />
      </div>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-2 text-[11px] font-semibold text-primary hover:text-primary-dark transition-colors"
        >
          {expanded ? "Show less" : "Show full sections"}
        </button>
      )}
    </article>
  );
}

export default function SimilarityResults({ result, documents, onReset }) {
  const score = Math.max(
    0,
    Math.min(100, Number(result?.overallScore) || 0),
  );
  const level = scoreLevel(score);
  const matches = Array.isArray(result?.matchedSections)
    ? result.matchedSections
    : [];
  const explanation = String(result?.explanation || "").trim();

  return (
    <div className="space-y-5 animate-fade-up">
      {/* ================= Overall score ================= */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-forest to-forest-700 text-white shadow-brand-lg">
        <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/5" />
        <div className="absolute right-16 -bottom-16 w-40 h-40 rounded-full bg-white/5" />

        <div className="relative p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-tea-100">
                <GitCompare className="w-3.5 h-3.5" />
                Comparison complete
              </div>

              <h2 className="mt-3 text-2xl sm:text-3xl font-semibold">
                {level.label}
              </h2>
              <p className="mt-1.5 text-sm text-tea-200/90 max-w-lg leading-relaxed">
                {level.message}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs">
                  <span className="text-tea-200/80">Documents</span>{" "}
                  <span className="font-semibold">{documents.length}</span>
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs">
                  <span className="text-tea-200/80">Matched sections</span>{" "}
                  <span className="font-semibold">{matches.length}</span>
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs">
                  <span className="text-tea-200/80">Overall score</span>{" "}
                  <span className="font-semibold">
                    {formatScore(score)}%
                  </span>
                </span>
              </div>
            </div>

            <div
              className="w-28 h-28 sm:w-36 sm:h-36 rounded-full p-2 shrink-0"
              style={{
                background: `conic-gradient(var(--color-tea-300) ${score}%, rgba(255,255,255,0.14) 0)`,
              }}
              aria-label={`Overall similarity score ${formatScore(score)} percent`}
            >
              <div className="w-full h-full rounded-full bg-forest flex flex-col items-center justify-center">
                <span className="text-3xl sm:text-4xl font-bold leading-none tabular-nums">
                  {formatScore(score)}%
                </span>
                <span className="mt-1.5 text-[10px] text-tea-200/80">
                  overall score
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Matched sections ================= */}
      <section className="rounded-2xl border border-border-default bg-card shadow-brand-sm p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Most closely related sections
            </h3>
            <p className="mt-1 text-sm text-text-secondary">
              Ranked by semantic similarity — the strongest section-level
              overlap across your selected documents.
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-border-default bg-bg-light px-2.5 py-1 text-[11px] font-semibold text-text-secondary">
            {matches.length} match{matches.length === 1 ? "" : "es"}
          </span>
        </div>

        {matches.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border-default bg-bg-light px-4 py-9 text-center">
            <div className="w-11 h-11 rounded-xl bg-primary-fade flex items-center justify-center mx-auto mb-3">
              <FileSearch className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm font-medium text-text-primary">
              No strong section matches found
            </p>
            <p className="mt-1 text-xs text-text-secondary leading-relaxed max-w-md mx-auto">
              The selected documents may be unrelated, or they may discuss
              different topics without shared passages. The overall score and
              AI explanation below still reflect the comparison.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {matches.map((match, index) => (
              <MatchCard
                key={`${match.sourceDocId || "s"}-${
                  match.targetDocId || "t"
                }-${index}`}
                match={match}
                index={index}
              />
            ))}
          </div>
        )}
      </section>

      {/* ================= AI explanation ================= */}
      <section className="rounded-2xl border border-border-default bg-card shadow-brand-sm p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="w-9 h-9 rounded-xl bg-primary-fade flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-primary" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-text-primary">
                AI explanation
              </h3>
              <span className="rounded-full border border-primary/20 bg-primary-fade px-2 py-0.5 text-[10px] font-semibold text-primary">
                Gemini
              </span>
            </div>
            <p className="mt-1 text-sm text-text-secondary">
              A plain-language reading of whether the documents share ideas or
              only structural similarities.
            </p>

            <div className="markdown-content mt-4 rounded-xl border border-border-default bg-bg-light p-3.5 sm:p-4 text-text-primary">
              {explanation ? (
                <ReactMarkdown>{explanation}</ReactMarkdown>
              ) : (
                <p className="text-sm text-text-secondary">
                  No explanation was returned for this comparison.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border-default bg-bg text-sm font-semibold text-text-secondary hover:text-primary hover:border-primary/40 hover:bg-primary-fade transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Compare another set
        </button>
      </div>
    </div>
  );
}
