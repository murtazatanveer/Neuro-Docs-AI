import { useMemo } from "react";
import { ChevronDown } from "lucide-react";

import {
  DIFFICULTY_STYLES,
  correctnessMeta,
  formatScore,
  performanceMeta,
  prettyDifficulty,
} from "../utils/format";

export default function ReportScreen({
  evaluations,
  docName,
  difficulty,
  onPracticeAgain,
  onNewSession,
  regenerating,
  error,
}) {
  const stats = useMemo(() => {
    const scores = evaluations.map((item) => Number(item.result?.score) || 0);
    const total = scores.reduce((sum, score) => sum + score, 0);
    const average = scores.length > 0 ? total / scores.length : 0;
    const percentage = Math.round(average * 10);
    const best = scores.length > 0 ? Math.max(...scores) : 0;
    const correct = evaluations.filter(
      (item) => item.result?.correctness === "correct",
    ).length;

    return {
      average,
      percentage,
      best,
      correct,
      count: evaluations.length,
      performance: performanceMeta(percentage),
    };
  }, [evaluations]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 pt-16 pb-10 sm:py-12">
      {/* ================= Hero (Solid House Green + Ceremony Gold) ================= */}
      <section className="relative overflow-hidden rounded-xl bg-house text-white shadow-card animate-fade-up">
        <div className="relative p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <div className="inline-flex items-center px-3 py-1 rounded-lg bg-uplift border border-gold/45 text-xs font-medium leading-none text-gold">
                Final report
              </div>
              <h1 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-white">
                Interview complete
              </h1>
              <p className="mt-2 text-sm font-normal text-white/85 max-w-md leading-normal">
                {stats.performance.message}
              </p>
              <p className="mt-2 text-xs font-normal text-white/65 truncate max-w-xs">
                {docName} · {prettyDifficulty(difficulty)} difficulty
              </p>
            </div>

            <div
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-2 shrink-0"
              style={{
                background: `conic-gradient(var(--sb-gold) ${stats.percentage}%, rgba(255,255,255,0.16) 0)`,
              }}
              role="img"
              aria-label={`Overall score ${formatScore(stats.average)} out of 10`}
            >
              <div className="w-full h-full rounded-full bg-house flex flex-col items-center justify-center">
                <span className="text-3xl sm:text-4xl font-bold leading-none tabular-nums text-white">
                  {formatScore(stats.average)}
                </span>
                <span className="mt-1 text-xs font-normal text-white/75">
                  out of 10
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-lg bg-uplift border border-gold/40 text-xs font-bold leading-none text-gold">
              {stats.performance.label}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-uplift text-xs leading-none text-white tabular-nums">
              <span className="text-white/75">Overall</span>{" "}
              <span className="font-bold">{stats.percentage}%</span>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-uplift text-xs leading-none text-white tabular-nums">
              <span className="text-white/75">Questions</span>{" "}
              <span className="font-bold">{stats.count}</span>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-uplift text-xs leading-none text-white tabular-nums">
              <span className="text-white/75">Best</span>{" "}
              <span className="font-bold">{formatScore(stats.best)}/10</span>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-uplift text-xs leading-none text-white tabular-nums">
              <span className="text-white/75">Fully correct</span>{" "}
              <span className="font-bold">
                {stats.correct}/{stats.count}
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* ================= Breakdown ================= */}
      <section className="mt-8">
        <h2 className="text-sm font-bold leading-normal text-brand">
          Question breakdown
        </h2>
        <p className="mt-1 text-xs font-normal leading-normal text-text-secondary">
          Review the feedback, missed points, and model answers for each
          question
        </p>

        <div className="mt-4 space-y-3">
          {evaluations.map((item, index) => (
            <QuestionResultCard
              key={`${item.question?.question}-${index}`}
              index={index}
              item={item}
            />
          ))}
        </div>
      </section>

      {/* ================= Actions ================= */}
      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="mt-5 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
        >
          {error}
        </div>
      )}

      <div className="mt-6 flex flex-col sm:flex-row sm:justify-end gap-3">
        <button
          type="button"
          onClick={onNewSession}
          disabled={regenerating}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-border-default bg-card text-sm font-medium leading-none text-text-primary hover:border-primary hover:text-brand hover:bg-primary-fade active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 disabled:opacity-60 cursor-pointer"
        >
          Change settings
        </button>
        <button
          type="button"
          onClick={onPracticeAgain}
          disabled={regenerating}
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dark text-white text-sm font-medium leading-none active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-70 cursor-pointer"
        >
          {regenerating ? "Generating new set…" : "Practice again"}
        </button>
      </div>
    </div>
  );
}

function QuestionResultCard({ index, item }) {
  const result = item.result || {};
  const question = item.question || {};
  const meta = correctnessMeta(result.correctness);

  return (
    <article className="rounded-xl border border-border-default bg-card shadow-card p-5 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded bg-house text-white text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
            {index + 1}
          </span>
          <span
            className={`px-2 py-0.5 rounded border text-xs font-medium leading-none ${
              DIFFICULTY_STYLES[question.difficulty] ||
              DIFFICULTY_STYLES.medium
            }`}
          >
            {prettyDifficulty(question.difficulty)}
          </span>
          {question.topic && (
            <span className="hidden sm:inline text-xs font-normal text-text-light">
              {question.topic}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-bold leading-none ${meta.badge}`}
          >
            {meta.label}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-primary-fade text-xs font-bold leading-none text-brand tabular-nums">
            {formatScore(result.score)}/10
          </span>
        </div>
      </div>

      <p className="mt-3 text-sm font-bold leading-normal text-text-primary">
        {question.question}
      </p>

      <p className="mt-2 text-xs font-normal leading-normal text-text-secondary">
        {result.feedback}
      </p>

      {(result.matchedPoints?.length > 0 ||
        result.missingPoints?.length > 0 ||
        result.referenceAnswer) && (
        <details className="group mt-3 rounded-lg border border-border-default bg-bg">
          <summary className="cursor-pointer list-none flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-text-primary">
            <span>Detailed evaluation</span>
            <ChevronDown
              className="w-4 h-4 ml-auto text-text-light transition-transform duration-150 group-open:rotate-180"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </summary>

          <div className="px-4 pb-4 space-y-3 border-t border-border-default pt-3">
            {result.matchedPoints?.length > 0 && (
              <PointList
                title="What you covered"
                points={result.matchedPoints}
                tone="correct"
              />
            )}
            {result.missingPoints?.length > 0 && (
              <PointList
                title="What was missing"
                points={result.missingPoints}
                tone="missing"
              />
            )}
            {result.referenceAnswer && (
              <div>
                <p className="text-xs font-bold text-text-light">
                  Model answer
                </p>
                <p className="mt-1 text-xs font-normal leading-normal text-text-secondary">
                  {result.referenceAnswer}
                </p>
              </div>
            )}
          </div>
        </details>
      )}

      <details className="group mt-2 rounded-lg border border-border-default bg-bg">
        <summary className="cursor-pointer list-none flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-text-primary">
          <span>Your answer</span>
          <ChevronDown
            className="w-4 h-4 ml-auto text-text-light transition-transform duration-150 group-open:rotate-180"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </summary>
        <p className="px-4 pb-4 text-xs font-normal leading-normal text-text-secondary whitespace-pre-wrap border-t border-border-default pt-3">
          {item.userAnswer}
        </p>
      </details>
    </article>
  );
}

function PointList({ title, points, tone }) {
  const isCorrect = tone === "correct";
  return (
    <div>
      <p
        className={`text-xs font-bold ${
          isCorrect ? "text-brand" : "text-warning"
        }`}
      >
        {title}
      </p>
      <ul className="mt-1 space-y-1">
        {points.map((point, index) => (
          <li
            key={`${point}-${index}`}
            className="text-xs font-normal leading-normal text-text-secondary"
          >
            - {point}
          </li>
        ))}
      </ul>
    </div>
  );
}
