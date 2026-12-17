import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  X,
} from "lucide-react";

import { correctnessMeta, formatScore } from "../utils/format";

export default function FeedbackCard({ evaluation, isLast, onNext }) {
  const meta = correctnessMeta(evaluation.correctness);
  const percentage = Math.max(
    0,
    Math.min(100, (Number(evaluation.score) / 10) * 100),
  );

  return (
    <section className="mt-4 rounded-2xl border border-border-default bg-card shadow-brand-sm p-4 sm:p-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-text-primary">
            Answer evaluated
          </h2>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${meta.badge}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
          {meta.label}
        </span>
      </div>

      <div className="mt-4 flex items-start gap-4">
        <div
          className="w-16 h-16 rounded-full p-1.5 shrink-0"
          style={{
            background: `conic-gradient(${meta.ring} ${percentage}%, var(--color-bg-gray) 0)`,
          }}
          aria-label={`Score ${formatScore(evaluation.score)} out of 10`}
        >
          <div className="w-full h-full rounded-full bg-card flex flex-col items-center justify-center">
            <span className="text-xl font-bold leading-none text-forest">
              {formatScore(evaluation.score)}
            </span>
            <span className="mt-0.5 text-[9px] text-text-light">out of 10</span>
          </div>
        </div>

        <p className="flex-1 text-sm leading-relaxed text-text-secondary">
          {evaluation.feedback}
        </p>
      </div>

      {(evaluation.matchedPoints?.length > 0 ||
        evaluation.missingPoints?.length > 0) && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {evaluation.matchedPoints?.length > 0 && (
            <div className="rounded-xl border border-primary/20 bg-primary-fade/60 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                What you covered
              </p>
              <ul className="mt-2 space-y-1.5">
                {evaluation.matchedPoints.map((point, index) => (
                  <li
                    key={`${point}-${index}`}
                    className="flex items-start gap-1.5 text-xs leading-relaxed text-text-secondary"
                  >
                    <Check className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.missingPoints?.length > 0 && (
            <div className="rounded-xl border border-warning/30 bg-warning/5 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-warning">
                What was missing
              </p>
              <ul className="mt-2 space-y-1.5">
                {evaluation.missingPoints.map((point, index) => (
                  <li
                    key={`${point}-${index}`}
                    className="flex items-start gap-1.5 text-xs leading-relaxed text-text-secondary"
                  >
                    <X className="w-3.5 h-3.5 mt-0.5 text-warning shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {evaluation.referenceAnswer && (
        <details className="group mt-4 rounded-xl border border-border-default bg-bg-light">
          <summary className="cursor-pointer list-none flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-text-primary">
            <BookOpen className="w-3.5 h-3.5 text-primary" />
            Model answer from the document
            <ChevronDown className="w-3.5 h-3.5 ml-auto text-text-light transition-transform group-open:rotate-180" />
          </summary>
          <p className="px-3 pb-3 text-xs leading-relaxed text-text-secondary">
            {evaluation.referenceAnswer}
          </p>
        </details>
      )}

      <button
        type="button"
        onClick={onNext}
        className="mt-5 w-full sm:w-auto sm:ml-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold shadow-brand-sm hover:shadow-brand-md active:scale-[0.99] transition-all duration-150"
      >
        {isLast ? "View final report" : "Next question"}
        <ArrowRight className="w-4 h-4" />
      </button>
    </section>
  );
}
