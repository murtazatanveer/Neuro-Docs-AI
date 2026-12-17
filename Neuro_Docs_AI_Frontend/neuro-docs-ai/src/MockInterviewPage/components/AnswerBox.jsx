import { AlertCircle, Loader2, Mic, Send } from "lucide-react";

export default function AnswerBox({
  answer,
  onChange,
  onSubmit,
  evaluating,
  error,
  stt,
  voiceError,
  onToggleMic,
  onStopSpeaking,
}) {
  const canSubmit = answer.trim().length > 0 && !evaluating;
  const wordCount = answer.trim()
    ? answer.trim().split(/\s+/).length
    : 0;

  const handleKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      if (canSubmit) onSubmit();
    }
  };

  return (
    <section className="mt-4 rounded-2xl border border-border-default bg-card shadow-brand-sm p-4 sm:p-6 animate-fade-up">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-text-primary">Your answer</h2>
        <span className="text-[11px] text-text-light">
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </span>
      </div>

      {stt.listening && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-primary/25 bg-primary-fade px-3 py-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
          </span>
          <p className="text-xs font-medium text-primary">
            Listening… speak clearly. Tap the mic again to stop.
          </p>
        </div>
      )}

      <textarea
        value={answer}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={onStopSpeaking}
        maxLength={5000}
        rows={6}
        disabled={evaluating}
        placeholder="Speak your answer with the mic, or type it here…"
        aria-label="Your answer"
        className="mt-3 w-full resize-y rounded-xl border border-border-default bg-input px-3.5 py-3 text-base sm:text-sm leading-6 text-text-primary placeholder:text-text-light focus:border-border-focused focus:outline-none focus:ring-4 focus:ring-primary/15 transition disabled:opacity-70"
      />

      <div className="mt-1.5 flex items-center justify-between text-[11px] text-text-light">
        <span>{answer.length}/5000 characters</span>
        <span className="hidden sm:inline">Ctrl / ⌘ + Enter to submit</span>
      </div>

      {(error || voiceError) && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error || voiceError}</span>
        </div>
      )}

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMic}
            disabled={evaluating || !stt.supported}
            aria-label={stt.listening ? "Stop voice input" : "Start voice input"}
            title={
              stt.supported
                ? stt.listening
                  ? "Stop listening"
                  : "Answer with your voice"
                : "Voice input isn't supported in this browser"
            }
            className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 ${
              !stt.supported
                ? "bg-disabled-bg text-disabled-text cursor-not-allowed"
                : stt.listening
                  ? "bg-error text-white shadow-brand-md animate-pulse"
                  : "bg-primary-fade text-primary border border-primary/30 hover:bg-primary hover:text-white active:scale-95"
            }`}
          >
            <Mic className="w-5 h-5" />
          </button>
          <div className="leading-tight">
            <p className="text-xs font-medium text-text-primary">
              {!stt.supported
                ? "Voice input unavailable"
                : stt.listening
                  ? "Listening…"
                  : "Answer by voice"}
            </p>
            <p className="text-[11px] text-text-light">
              {!stt.supported
                ? "Type your answer instead"
                : stt.listening
                  ? "Tap to stop"
                  : "Tap to start speaking"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className={`sm:ml-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
            canSubmit
              ? "bg-primary hover:bg-primary-dark text-white shadow-brand-sm hover:shadow-brand-md active:scale-[0.98]"
              : "bg-disabled-bg text-disabled-text cursor-not-allowed"
          }`}
        >
          {evaluating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Evaluating…
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Submit answer
            </>
          )}
        </button>
      </div>
    </section>
  );
}
