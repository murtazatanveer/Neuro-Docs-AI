import { useMemo } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  Loader2,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";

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
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-7 sm:py-10">
      {/* ================= Hero ================= */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-forest to-forest-700 text-white shadow-brand-lg animate-fade-up">
        <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/5" />
        <div className="absolute right-16 -bottom-16 w-40 h-40 rounded-full bg-white/5" />

        <div className="relative p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-tea-100">
                <Trophy className="w-3.5 h-3.5" />
                Final report
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl font-semibold">
                Interview complete
              </h1>
              <p className="mt-1 text-sm text-tea-200/90 max-w-md leading-relaxed">
                {stats.performance.message}
              </p>
              <p className="mt-2 text-[11px] text-tea-300/80 truncate max-w-xs">
                {docName} · {prettyDifficulty(difficulty)} difficulty
              </p>
            </div>

            <div
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-2 shrink-0"
              style={{
                background: `conic-gradient(var(--color-tea-300) ${stats.percentage}%, rgba(255,255,255,0.14) 0)`,
              }}
              aria-label={`Overall score ${formatScore(stats.average)} out of 10`}
            >
              <div className="w-full h-full rounded-full bg-forest flex flex-col items-center justify-center">
                <span className="text-3xl sm:text-4xl font-bold leading-none">
                  {formatScore(stats.average)}
                </span>
                <span className="mt-1 text-[10px] text-tea-200/80">
                  out of 10
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs font-semibold">
              {stats.performance.label}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs">
              <span className="text-tea-200/80">Overall</span>{" "}
              <span className="font-semibold">{stats.percentage}%</span>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs">
              <span className="text-tea-200/80">Questions</span>{" "}
              <span className="font-semibold">{stats.count}</span>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs">
              <span className="text-tea-200/80">Best</span>{" "}
              <span className="font-semibold">
                {formatScore(stats.best)}/10
              </span>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs">
              <span className="text-tea-200/80">Fully correct</span>{" "}
              <span className="font-semibold">
                {stats.correct}/{stats.count}
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* ================= Breakdown ================= */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold text-text-primary">
          Question breakdown
        </h2>
        <p className="mt-0.5 text-xs text-text-secondary">
          Review the feedback, missed points, and model answers for each
          question.
        </p>

        <div className="mt-3 space-y-3">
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
        <div className="mt-5 flex items-start gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-6 flex flex-col sm:flex-row sm:justify-end gap-2.5">
        <button
          type="button"
          onClick={onNewSession}
          disabled={regenerating}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border-default bg-bg text-sm font-semibold text-text-primary hover:bg-bg-light transition-colors disabled:opacity-60"
        >
          <ArrowLeft className="w-4 h-4" />
          Change settings
        </button>
        <button
          type="button"
          onClick={onPracticeAgain}
          disabled={regenerating}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold shadow-brand-sm hover:shadow-brand-md transition-all disabled:opacity-70"
        >
          {regenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating new set…
            </>
          ) : (
            <>
              <RotateCcw className="w-4 h-4" />
              Practice again
            </>
          )}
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
    <article className="rounded-2xl border border-border-default bg-card shadow-brand-sm p-4 sm:p-5 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-forest text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
            {index + 1}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold uppercase tracking-wide ${
              DIFFICULTY_STYLES[question.difficulty] ||
              DIFFICULTY_STYLES.medium
            }`}
          >
            {prettyDifficulty(question.difficulty)}
          </span>
          {question.topic && (
            <span className="hidden sm:inline text-[11px] text-text-light">
              {question.topic}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-semibold ${meta.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
            {meta.label}
          </span>
          <span className="px-2.5 py-0.5 rounded-md bg-bg-gray text-xs font-bold text-forest">
            {formatScore(result.score)}/10
          </span>
        </div>
      </div>

      <p className="mt-2.5 text-sm font-semibold leading-relaxed text-forest">
        {question.question}
      </p>

      <p className="mt-2 text-xs leading-relaxed text-text-secondary">
        {result.feedback}
      </p>

      {(result.matchedPoints?.length > 0 ||
        result.missingPoints?.length > 0 ||
        result.referenceAnswer) && (
        <details className="group mt-3 rounded-xl border border-border-default bg-bg-light">
          <summary className="cursor-pointer list-none flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-text-primary">
            <BookOpen className="w-3.5 h-3.5 text-primary" />
            Detailed evaluation
            <ChevronDown className="w-3.5 h-3.5 ml-auto text-text-light transition-transform group-open:rotate-180" />
          </summary>

          <div className="px-3 pb-3 space-y-3 border-t border-border-default pt-2.5">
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
                <p className="text-[10px] font-semibold uppercase tracking-wide text-text-light">
                  Model answer
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {result.referenceAnswer}
                </p>
              </div>
            )}
          </div>
        </details>
      )}

      <details className="group mt-2 rounded-xl border border-border-default bg-bg-light">
        <summary className="cursor-pointer list-none flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-text-primary">
          Your answer
          <ChevronDown className="w-3.5 h-3.5 ml-auto text-text-light transition-transform group-open:rotate-180" />
        </summary>
        <p className="px-3 pb-3 text-xs leading-relaxed text-text-secondary whitespace-pre-wrap border-t border-border-default pt-2.5">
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
        className={`text-[10px] font-semibold uppercase tracking-wide ${
          isCorrect ? "text-primary" : "text-warning"
        }`}
      >
        {title}
      </p>
      <ul className="mt-1 space-y-1">
        {points.map((point, index) => (
          <li
            key={`${point}-${index}`}
            className="flex items-start gap-1.5 text-xs leading-relaxed text-text-secondary"
          >
            {isCorrect ? (
              <Check className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 mt-0.5 text-warning shrink-0" />
            )}
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
