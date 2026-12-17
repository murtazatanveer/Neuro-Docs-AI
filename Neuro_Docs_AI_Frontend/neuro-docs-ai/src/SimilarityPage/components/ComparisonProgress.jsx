import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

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
    title: "Ranking & explaining",
    detail: "Ranking closest matches and asking Gemini to explain",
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
      className="mt-4 rounded-xl border border-primary/20 bg-white p-3.5 animate-fade-in"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-text-primary">
          {STEPS[activeStep].title}…
        </span>
        <span className="text-[11px] font-semibold text-primary tabular-nums">
          {Math.round(progress)}%
        </span>
      </div>

      <div className="mt-2 h-2 rounded-full bg-bg-gray overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="mt-2 text-[11px] text-text-secondary">
        {STEPS[activeStep].detail}
      </p>

      <ol className="mt-3 space-y-1.5">
        {STEPS.map((step, index) => {
          const done = index < activeStep;
          const current = index === activeStep;
          return (
            <li
              key={step.title}
              className={`flex items-center gap-2 text-[11px] ${
                done
                  ? "text-primary"
                  : current
                    ? "text-text-primary font-medium"
                    : "text-text-light"
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                  done
                    ? "bg-primary text-white"
                    : current
                      ? "bg-primary-fade text-primary"
                      : "bg-bg-gray text-text-light"
                }`}
              >
                {done ? (
                  <Check className="w-2.5 h-2.5" />
                ) : current ? (
                  <Loader2 className="w-2.5 h-2.5 animate-spin" />
                ) : (
                  <span className="w-1 h-1 rounded-full bg-current" />
                )}
              </span>
              {step.title}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
