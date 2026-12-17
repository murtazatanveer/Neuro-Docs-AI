import { Square, Volume2 } from "lucide-react";

import {
  DIFFICULTY_STYLES,
  prettyDifficulty,
} from "../utils/format";

export default function QuestionCard({
  index,
  total,
  question,
  tts,
  autoRead,
  onToggleAutoRead,
}) {
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;

  return (
    <section className="rounded-2xl border border-border-default bg-card shadow-brand-sm overflow-hidden animate-fade-up">
      {/* Progress */}
      <div className="h-1.5 bg-bg-gray">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-primary">
              Question {index + 1} of {total}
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
              <span className="hidden sm:inline px-2 py-0.5 rounded-md border border-border-default bg-bg-light text-[10px] font-medium text-text-secondary">
                {question.topic}
              </span>
            )}
          </div>

          {tts.supported && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleAutoRead}
                role="switch"
                aria-checked={autoRead}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                  autoRead
                    ? "border-primary/30 bg-primary-fade text-primary"
                    : "border-border-default bg-bg text-text-light hover:text-text-secondary"
                }`}
                title="Automatically read each new question aloud"
              >
                <span
                  className={`relative w-6 h-3.5 rounded-full transition-colors ${
                    autoRead ? "bg-primary" : "bg-disabled-bg"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-2.5 h-2.5 rounded-full bg-white transition-all ${
                      autoRead ? "left-3" : "left-0.5"
                    }`}
                  />
                </span>
                Auto-read
              </button>

              <button
                type="button"
                onClick={() =>
                  tts.speaking ? tts.stop() : tts.speak(question.question)
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border-default bg-bg text-[11px] font-medium text-text-secondary hover:text-primary hover:border-primary/40 transition-colors"
              >
                {tts.speaking ? (
                  <>
                    <Square className="w-3 h-3" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    Read aloud
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        <p className="mt-4 text-lg sm:text-xl font-semibold leading-relaxed text-forest">
          {question.question}
        </p>

        {tts.speaking && (
          <div className="mt-3 inline-flex items-center gap-2 text-[11px] text-primary">
            <span className="flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-1.5 bg-primary rounded-full animate-pulse" />
              <span className="w-0.5 h-3 bg-primary rounded-full animate-pulse [animation-delay:120ms]" />
              <span className="w-0.5 h-2 bg-primary rounded-full animate-pulse [animation-delay:240ms]" />
              <span className="w-0.5 h-3.5 bg-primary rounded-full animate-pulse [animation-delay:360ms]" />
            </span>
            Reading question…
          </div>
        )}

        {!tts.supported && (
          <p className="mt-3 text-[11px] text-text-light">
            Read-aloud isn&apos;t supported in this browser.
          </p>
        )}
      </div>
    </section>
  );
}
