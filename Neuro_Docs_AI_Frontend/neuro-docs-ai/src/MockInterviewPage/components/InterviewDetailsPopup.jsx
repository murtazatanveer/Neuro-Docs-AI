import { useEffect } from "react";
import {
  correctnessMeta,
  formatScore,
  prettyDifficulty,
} from "../utils/format";

function formatDate(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function InterviewDetailsPopup({ interview, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!interview) return null;

  const evaluations = Array.isArray(interview.evaluations)
    ? interview.evaluations
    : [];
  const questions = Array.isArray(interview.questions)
    ? interview.questions
    : [];
  const overallScore = Number(interview.overallScore) || 0;
  const updatedLabel = formatDate(interview.updatedAt);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-overlay backdrop-blur-sm animate-fade-in font-mono"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Interview details: ${interview.fileName || "Mock interview"}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto overscroll-contain rounded bg-card border border-border-default p-6 animate-scale-in"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-border-default">
          <div className="min-w-0">
            <p className="text-xs font-medium leading-normal text-text-light">
              Completed interview
            </p>
            <h2 className="mt-1 text-lg font-bold leading-normal text-brand break-words">
              {interview.fileName || "Untitled document"}
            </h2>
            {updatedLabel && (
              <p className="mt-1 text-xs font-normal leading-normal text-text-secondary">
                Last updated {updatedLabel}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded border border-border-default text-xs font-medium leading-none text-text-secondary hover:border-primary hover:text-text-primary active:scale-[0.97] transition-[border-color,color,transform] duration-150 shrink-0 cursor-pointer"
          >
            Close
          </button>
        </div>

        {/* Summary metrics */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <MetricBox label="Overall score" value={`${formatScore(overallScore)}/10`} />
          <MetricBox
            label="Difficulty"
            value={prettyDifficulty(interview.difficulty) || "—"}
          />
          <MetricBox
            label="Questions"
            value={String(interview.totalQuestions || questions.length)}
          />
          <MetricBox
            label="Status"
            value={interview.status === "completed" ? "Completed" : "In progress"}
          />
        </div>

        {/* Question-by-question evaluations */}
        <div className="mt-6">
          <h3 className="text-sm font-bold leading-normal text-text-primary">
            Evaluated responses ({evaluations.length})
          </h3>

          {evaluations.length === 0 ? (
            <p className="mt-3 rounded border border-border-default bg-bg p-4 text-xs font-normal text-text-secondary">
              No evaluated answers were recorded for this session
            </p>
          ) : (
            <div className="mt-3 space-y-4">
              {evaluations.map((item, idx) => {
                const meta = correctnessMeta(item.correctness);
                return (
                  <article
                    key={`${item.question || idx}-${idx}`}
                    className="rounded border border-border-default bg-bg p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-text-light tabular-nums">
                        Question {idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded border text-xs font-medium leading-none ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                        <span className="px-2.5 py-1 rounded border border-border-default bg-card text-xs font-bold leading-none text-brand tabular-nums">
                          {formatScore(item.score)}/{item.maxScore || 10}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-sm font-bold leading-normal text-text-primary">
                      {item.question}
                    </p>

                    <div className="mt-3 rounded border border-border-default bg-card p-3">
                      <p className="text-xs font-medium text-text-light">
                        Your answer
                      </p>
                      <p className="mt-1 text-xs font-normal leading-normal text-text-secondary whitespace-pre-wrap">
                        {item.userAnswer || "—"}
                      </p>
                    </div>

                    {item.feedback && (
                      <div className="mt-3">
                        <p className="text-xs font-medium text-text-light">
                          Feedback
                        </p>
                        <p className="mt-1 text-xs font-normal leading-normal text-text-secondary">
                          {item.feedback}
                        </p>
                      </div>
                    )}

                    {(item.matchedPoints?.length > 0 ||
                      item.missingPoints?.length > 0) && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {item.matchedPoints?.length > 0 && (
                          <div className="rounded border border-primary/25 bg-primary-fade/60 p-3">
                            <p className="text-xs font-bold text-brand">
                              What you covered
                            </p>
                            <ul className="mt-2 space-y-1">
                              {item.matchedPoints.map((pt, i) => (
                                <li
                                  key={`${pt}-${i}`}
                                  className="text-xs font-normal leading-normal text-text-secondary"
                                >
                                  - {pt}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {item.missingPoints?.length > 0 && (
                          <div className="rounded border border-warning/40 bg-warning-bg p-3">
                            <p className="text-xs font-bold text-warning">
                              What was missing
                            </p>
                            <ul className="mt-2 space-y-1">
                              {item.missingPoints.map((pt, i) => (
                                <li
                                  key={`${pt}-${i}`}
                                  className="text-xs font-normal leading-normal text-text-secondary"
                                >
                                  - {pt}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {item.referenceAnswer && (
                      <div className="mt-3 rounded border border-border-default bg-card p-3">
                        <p className="text-xs font-medium text-text-light">
                          Model answer
                        </p>
                        <p className="mt-1 text-xs font-normal leading-normal text-text-secondary">
                          {item.referenceAnswer}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricBox({ label, value }) {
  return (
    <div className="rounded border border-border-default bg-bg px-3 py-2">
      <p className="text-xs font-normal text-text-light">{label}</p>
      <p className="mt-1 text-sm font-bold text-text-primary tabular-nums">
        {value}
      </p>
    </div>
  );
}
