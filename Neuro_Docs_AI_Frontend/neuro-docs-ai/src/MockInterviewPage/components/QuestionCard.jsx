import { useMemo } from "react";
import { Square, Volume2 } from "lucide-react";

import { DIFFICULTY_STYLES, prettyDifficulty } from "../utils/format";

function tokenizeQuestion(text) {
  const tokens = [];
  const regex = /(\S+|\s+)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const value = match[0];
    const start = match.index;
    const end = start + value.length;
    tokens.push({
      value,
      start,
      end,
      isWord: /\S/.test(value),
    });
  }
  return tokens;
}

export default function QuestionCard({
  index,
  total,
  question,
  tts,
  autoRead,
  onToggleAutoRead,
}) {
  const progress = total > 0 ? (index + 1) / total : 0;
  const tokens = useMemo(
    () => tokenizeQuestion(question?.question || ""),
    [question?.question],
  );

  const spokenCharIndex =
    tts.speaking && typeof tts.spokenCharIndex === "number"
      ? tts.spokenCharIndex
      : -1;

  return (
    <section className="rounded-xl border border-border-default bg-card shadow-card overflow-hidden animate-fade-up">
      {/* GPU-composited progress bar */}
      <div className="h-1.5 bg-bg-gray overflow-hidden">
        <div
          className="h-full w-full bg-primary origin-left transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold leading-none text-brand tabular-nums">
              Question {index + 1} of {total}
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
              <span className="hidden sm:inline px-2 py-0.5 rounded border border-border-default bg-bg text-xs font-normal leading-none text-text-secondary">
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
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium leading-none border transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer ${
                  autoRead
                    ? "border-primary/35 bg-primary-fade text-brand"
                    : "border-border-default bg-bg text-text-light hover:text-text-secondary"
                }`}
                title="Automatically read each new question aloud"
              >
                <span
                  className={`relative w-6 h-3.5 rounded-full transition-colors duration-150 ${
                    autoRead ? "bg-primary" : "bg-disabled-bg"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-2.5 h-2.5 rounded-full bg-white transition-transform duration-150 ${
                      autoRead ? "translate-x-3" : "translate-x-0.5"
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
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border-default bg-bg text-xs font-medium leading-none text-text-secondary hover:text-brand hover:border-primary active:scale-[0.97] transition-[border-color,color,transform] duration-150 cursor-pointer"
              >
                {tts.speaking ? (
                  <>
                    <Square className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    Read aloud
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Question text with subtle upward lift on the currently spoken word */}
        <p className="mt-4 text-lg sm:text-xl font-bold leading-normal text-text-primary">
          {tokens.map((token) => {
            if (!token.isWord) {
              return <span key={token.start}>{token.value}</span>;
            }
            const isSpoken =
              spokenCharIndex >= token.start && spokenCharIndex < token.end;
            return (
              <span
                key={token.start}
                className={`inline-block transition-[transform,color] duration-150 ease-out will-change-transform ${
                  isSpoken ? "-translate-y-1 text-brand" : "translate-y-0"
                }`}
              >
                {token.value}
              </span>
            );
          })}
        </p>

        {tts.speaking && (
          <div className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-brand">
            <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
              <span className="w-0.5 h-1.5 bg-primary rounded-full animate-pulse" />
              <span className="w-0.5 h-3 bg-primary rounded-full animate-pulse [animation-delay:120ms]" />
              <span className="w-0.5 h-2 bg-primary rounded-full animate-pulse [animation-delay:240ms]" />
              <span className="w-0.5 h-3.5 bg-primary rounded-full animate-pulse [animation-delay:360ms]" />
            </span>
            Reading question…
          </div>
        )}

        {!tts.supported && (
          <p className="mt-3 text-xs font-normal text-text-light">
            Read-aloud isn&apos;t supported in this browser
          </p>
        )}
      </div>
    </section>
  );
}
