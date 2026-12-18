import { useState } from "react";
import MarkdownContent from "../../Common/Components/MarkdownContent";
import useCountUp from "../../Common/Hooks/useCountUp";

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

const RING_RADIUS = 54;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const SCORE_ANIMATION_MS = 1800;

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
    <div className="min-w-0 rounded-xl border border-border-default bg-bg p-4">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
        <p className="truncate text-xs font-medium text-brand">{label}</p>
      </div>
      <p
        className={`mt-2 whitespace-pre-wrap break-words text-xs font-normal leading-normal text-text-secondary ${
          expanded ? "" : "line-clamp-4"
        }`}
      >
        {text || "No text available"}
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
    <article className="rounded-xl border border-border-default bg-card shadow-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-6 h-6 rounded-md bg-house text-white text-xs font-medium tabular-nums flex items-center justify-center shrink-0">
            {index + 1}
          </span>
          <span className="truncate text-xs font-medium text-text-secondary">
            {match.sourceDocName || "Source"} →{" "}
            {match.targetDocName || "Target"}
          </span>
        </div>

        <span className="shrink-0 rounded-lg bg-primary-fade px-2.5 py-1 text-xs font-medium leading-none text-brand tabular-nums">
          {percentage.toFixed(1)}% match
        </span>
      </div>

      <div className="mt-3 h-1.5 rounded-full bg-bg-gray overflow-hidden">
        <div
          className="h-full w-full rounded-full bg-primary origin-left"
          style={{ transform: `scaleX(${percentage / 100})` }}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          className="mt-3 text-xs font-medium text-brand hover:underline transition-colors duration-150 cursor-pointer"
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
  const animatedScore = useCountUp(score, {
    max: 100,
    durationMs: SCORE_ANIMATION_MS,
  });
  const strokeOffset = RING_CIRCUMFERENCE * (1 - animatedScore / 100);

  const level = scoreLevel(score);
  const matches = Array.isArray(result?.matchedSections)
    ? result.matchedSections
    : [];
  const explanation = String(result?.explanation || "").trim();

  return (
    <div className="space-y-6 animate-fade-up">
      {/* ================= Solid House Green Feature Band ================= */}
      <section className="rounded-xl bg-house text-white border border-white/10 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <div className="inline-flex items-center px-3 py-1 rounded-lg border border-ai-yellow/60 text-ai-yellow text-xs font-medium leading-none">
              Comparison complete
            </div>

            <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-white">
              {level.label}
            </h2>
            <p className="mt-2 text-sm font-normal text-white/75 max-w-lg leading-normal">
              {level.message}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-uplift text-xs tabular-nums">
                <span className="text-white/70">Documents</span>{" "}
                <span className="font-bold text-white">{documents.length}</span>
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-uplift text-xs tabular-nums">
                <span className="text-white/70">Matched sections</span>{" "}
                <span className="font-bold text-white">{matches.length}</span>
              </span>
            </div>
          </div>

          {/* Animated yellow circular progress ring + counting score */}
          <div
            className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center"
            role="img"
            aria-label={`Overall similarity score ${formatScore(score)} percent`}
          >
            <svg
              className="w-full h-full -rotate-90"
              viewBox="0 0 128 128"
              aria-hidden="true"
            >
              <circle
                cx="64"
                cy="64"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255, 255, 255, 0.16)"
                strokeWidth="8"
              />
              <circle
                cx="64"
                cy="64"
                r={RING_RADIUS}
                fill="none"
                stroke="#facc15"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl sm:text-4xl font-bold leading-none tabular-nums text-white">
                {formatScore(animatedScore)}%
              </span>
              <span className="mt-1.5 text-xs font-normal text-white/70">
                overall score
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Matched sections ================= */}
      <section className="rounded-xl border border-border-default bg-card shadow-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold leading-normal text-brand">
              Most closely related sections
            </h3>
            <p className="mt-1 text-sm font-normal leading-normal text-text-secondary">
              Ranked by semantic similarity across your uploaded documents
            </p>
          </div>
          <span className="shrink-0 rounded-lg border border-border-default bg-bg px-3 py-1 text-xs font-medium leading-none text-text-secondary tabular-nums">
            {matches.length} match{matches.length === 1 ? "" : "es"}
          </span>
        </div>

        {matches.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border-default bg-bg px-4 py-10 text-center">
            <p className="text-sm font-bold text-text-primary">
              No strong section matches found
            </p>
            <p className="mt-1 text-xs font-normal text-text-secondary leading-normal max-w-md mx-auto">
              These documents appear to discuss distinct topics without shared
              passages. Review the plain language summary below for details.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {matches.map((match, index) => (
              <MatchCard
                key={`${match.sourceDocName || "s"}-${
                  match.targetDocName || "t"
                }-${index}`}
                match={match}
                index={index}
              />
            ))}
          </div>
        )}
      </section>

      {/* ================= Plain language summary (yellow card on both light & dark themes) ================= */}
      <section className="rounded-xl border border-border-default bg-card shadow-card p-5 sm:p-6">
        <h3 className="text-lg font-bold leading-normal text-brand">
          Plain language summary
        </h3>
        <p className="mt-1 text-sm font-normal leading-normal text-text-secondary">
          Whether the documents share genuine ideas or mainly structural
          similarity
        </p>

        <div className="markdown-content mt-4 rounded-xl border border-[#eab308]/60 bg-[#fef08a] shadow-card p-5 text-[#1c1917] [&_p]:text-[#1c1917] [&_li]:text-[#1c1917] [&_strong]:text-[#1c1917] [&_h1]:text-[#1c1917] [&_h2]:text-[#1c1917] [&_h3]:text-[#1c1917]">
          {explanation ? (
            <MarkdownContent>{explanation}</MarkdownContent>
          ) : (
            <p className="text-sm font-normal text-[#1c1917]">
              No summary was returned for this comparison
            </p>
          )}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-primary bg-transparent text-sm font-medium leading-none text-primary hover:bg-primary-fade active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer"
        >
          Compare another set
        </button>
      </div>
    </div>
  );
}
