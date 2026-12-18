import { ChevronDown } from "lucide-react";

import useCountUp from "../../Common/Hooks/useCountUp";
import { correctnessMeta, formatScore } from "../utils/format";

const RING_RADIUS = 28;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const SCORE_ANIMATION_MS = 1200;

export default function FeedbackCard({ evaluation, isLast, onNext }) {
  const meta = correctnessMeta(evaluation.correctness);
  const animatedScore = useCountUp(evaluation.score, {
    max: 10,
    durationMs: SCORE_ANIMATION_MS,
  });
  const percentage = Math.max(0, Math.min(100, (animatedScore / 10) * 100));
  const strokeOffset = RING_CIRCUMFERENCE * (1 - percentage / 100);

  return (
    <section className="mt-4 rounded-xl border border-border-default bg-card shadow-card p-5 sm:p-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold leading-normal text-text-primary">
          Answer evaluated
        </h2>

        {/* Rounded verdict card — dark green for Correct, dark red for Incorrect, no left dot */}
        <span
          className={`inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-bold leading-none ${meta.badge}`}
        >
          {meta.label}
        </span>
      </div>

      <div className="mt-4 flex items-start gap-4">
        {/* Animated question score out of 10 */}
        <div
          className="relative w-16 h-16 shrink-0 flex items-center justify-center"
          role="img"
          aria-label={`Score ${formatScore(evaluation.score)} out of 10`}
        >
          <svg
            className="w-full h-full -rotate-90"
            viewBox="0 0 68 68"
            aria-hidden="true"
          >
            <circle
              cx="34"
              cy="34"
              r={RING_RADIUS}
              fill="none"
              stroke="var(--sb-bg-gray)"
              strokeWidth="5"
            />
            <circle
              cx="34"
              cy="34"
              r={RING_RADIUS}
              fill="none"
              stroke={meta.ring}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeOffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold leading-none tabular-nums text-brand">
              {formatScore(animatedScore)}
            </span>
            <span className="mt-0.5 text-[9px] font-normal text-text-light">
              out of 10
            </span>
          </div>
        </div>

        <p className="flex-1 text-sm font-normal leading-normal text-text-secondary">
          {evaluation.feedback}
        </p>
      </div>

      {(evaluation.matchedPoints?.length > 0 ||
        evaluation.missingPoints?.length > 0) && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {evaluation.matchedPoints?.length > 0 && (
            <div className="rounded-lg border border-primary/25 bg-primary-fade/70 p-4">
              <p className="text-xs font-bold leading-normal text-brand">
                What you covered
              </p>
              <ul className="mt-2 space-y-1.5">
                {evaluation.matchedPoints.map((point, index) => (
                  <li
                    key={`${point}-${index}`}
                    className="text-xs font-normal leading-normal text-text-secondary"
                  >
                    - {point}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.missingPoints?.length > 0 && (
            <div className="rounded-lg border border-warning/50 bg-warning-bg p-4 animate-missing-pulse">
              <p className="text-xs font-bold leading-normal text-warning">
                What was missing
              </p>
              <ul className="mt-2 space-y-1.5">
                {evaluation.missingPoints.map((point, index) => (
                  <li
                    key={`${point}-${index}`}
                    className="text-xs font-normal leading-normal text-text-secondary"
                  >
                    - {point}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {evaluation.referenceAnswer && (
        <details className="group mt-4 rounded-lg border border-border-default bg-bg">
          <summary className="cursor-pointer list-none flex items-center gap-2 px-4 py-3 text-xs font-bold text-text-primary">
            <span>Model answer from the document</span>
            <ChevronDown
              className="w-4 h-4 ml-auto text-text-light transition-transform duration-150 group-open:rotate-180"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </summary>
          <p className="px-4 pb-4 text-xs font-normal leading-normal text-text-secondary">
            {evaluation.referenceAnswer}
          </p>
        </details>
      )}

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dark text-white text-sm font-medium leading-none active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer"
        >
          {isLast ? "View final report" : "Next question"}
        </button>
      </div>
    </section>
  );
}
