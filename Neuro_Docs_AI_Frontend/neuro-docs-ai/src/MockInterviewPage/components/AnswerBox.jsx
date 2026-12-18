import { Mic } from "lucide-react";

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

  return (
    <section className="mt-4 rounded-xl border border-border-default bg-card shadow-card p-5 sm:p-6 animate-fade-up">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold leading-normal text-text-primary">
          Your answer
        </h2>
        <span className="text-xs font-normal text-text-light tabular-nums">
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </span>
      </div>

      {stt.listening && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 flex items-center gap-2 rounded-lg border border-primary/25 bg-primary-fade px-3 py-2"
        >
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
          </span>
          <p className="text-xs font-medium text-brand">
            Listening… speak clearly. Tap the mic again to stop
          </p>
        </div>
      )}

      <textarea
        name="interviewAnswer"
        autoComplete="off"
        value={answer}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onStopSpeaking}
        maxLength={5000}
        rows={6}
        disabled={evaluating}
        placeholder="Speak your answer with the mic, or type it here…"
        aria-label="Your answer"
        className="chat-input-field mt-3 w-full resize-y rounded-lg border border-border-input bg-input px-3 py-3 font-mono text-base sm:text-sm font-normal leading-normal text-text-primary placeholder:text-text-light focus:border-border-focused focus:ring-2 focus:ring-primary/20 transition-colors duration-150 disabled:opacity-70"
      />

      <div className="mt-2 flex items-center justify-between text-xs font-normal text-text-light tabular-nums">
        <span>{answer.length}/5000 characters</span>
      </div>

      {(error || voiceError) && (
        <div
          role="alert"
          aria-live="polite"
          className="mt-3 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
        >
          {error || voiceError}
        </div>
      )}

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-3">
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
            className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-[background-color,border-color,color,transform,box-shadow] duration-150 ${
              !stt.supported
                ? "bg-disabled-bg text-disabled-text cursor-not-allowed"
                : stt.listening
                  ? "bg-error text-white shadow-frap animate-pulse cursor-pointer"
                  : "bg-primary-fade text-brand border border-primary/30 hover:bg-primary hover:text-white hover:shadow-frap active:scale-[0.97] cursor-pointer"
            }`}
          >
            <Mic className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
          <div className="leading-normal">
            <p className="text-xs font-bold text-text-primary">
              {!stt.supported
                ? "Voice input unavailable"
                : stt.listening
                  ? "Listening…"
                  : "Answer by voice"}
            </p>
            <p className="text-xs font-normal text-text-light">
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
          className={`sm:ml-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-medium leading-none transition-[background-color,transform] duration-150 ${
            canSubmit
              ? "bg-primary hover:bg-primary-dark text-white active:scale-[0.97] cursor-pointer"
              : "bg-disabled-bg text-disabled-text cursor-not-allowed"
          }`}
        >
          {evaluating ? "Evaluating…" : "Submit answer"}
        </button>
      </div>
    </section>
  );
}
