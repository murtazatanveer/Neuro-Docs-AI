import { useEffect, useState } from "react";

const STEPS = [
  {
    title: "Fetching sections",
    detail: "Reading every text chunk from your documents",
  },
  {
    title: "Measuring similarity",
    detail: "Comparing each section pair with cosine similarity",
  },
  {
    title: "Ranking & summarizing",
    detail: "Ranking closest matches and writing the plain-language summary",
  },
];

export default function ComparisonProgress({ active }) {
  const [progress, setProgress] = useState(6);

  useEffect(() => {
    if (!active) return;

    const timer = setInterval(() => {
      setProgress((previous) => {
        if (previous >= 93) return previous;
        const next = previous + Math.max(0.8, (93 - previous) * 0.08);
        return Math.min(93, next);
      });
    }, 400);

    return () => clearInterval(timer);
  }, [active]);

  if (!active) return null;

  const activeStep = progress < 34 ? 0 : progress < 72 ? 1 : 2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-4 rounded-xl border border-primary/25 bg-bg p-4 animate-fade-in"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-text-primary">
          {STEPS[activeStep].title}…
        </span>
        <span className="text-xs font-medium text-brand tabular-nums">
          {Math.round(progress)}%
        </span>
      </div>

      <div className="mt-2 h-2 rounded-full bg-bg-gray overflow-hidden">
        <div
          className="h-full w-full rounded-full bg-primary origin-left transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>

      <p className="mt-2 text-xs font-normal text-text-secondary">
        {STEPS[activeStep].detail}
      </p>

      <ol className="mt-3 space-y-2">
        {STEPS.map((step, index) => {
          const done = index < activeStep;
          const current = index === activeStep;
          return (
            <li
              key={step.title}
              className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs transition-colors duration-200 ${
                current
                  ? "bg-[#fef08a] border-[#eab308]/60 text-[#1c1917] font-medium"
                  : done
                    ? "bg-primary-fade/60 border-primary/20 text-brand"
                    : "bg-card border-border-default text-text-light"
              }`}
            >
              <span>{step.title}</span>
              {current && (
                <span
                  aria-hidden="true"
                  className="w-3.5 h-3.5 rounded-full border-2 border-[#1c1917] border-t-transparent animate-spin shrink-0"
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
