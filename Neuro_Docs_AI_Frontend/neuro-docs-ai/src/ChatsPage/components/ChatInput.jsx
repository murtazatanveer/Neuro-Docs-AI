import { useEffect } from "react";
import { Loader2, ArrowUp } from "lucide-react";

export default function ChatInput({
  value,
  onChange,
  onSubmit,
  ready,
  loading,
  inputRef,
}) {
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 192)}px`;
  }, [value, inputRef]);

  const canSend = ready && !loading && value.trim().length > 0;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <div className="shrink-0 px-3 sm:px-6 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-bg">
      <form onSubmit={onSubmit} className="max-w-3xl mx-auto">
        <div
          className={`flex items-end gap-2 rounded-2xl border p-2 pl-4 transition-all duration-200 ${
            ready
              ? "bg-input border-border-default shadow-brand-sm"
              : "bg-bg-gray border-border-default cursor-not-allowed"
          }`}
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!ready}
            placeholder={
              !ready
                ? "Add a source to start chatting…"
                : "Ask anything about your content…"
            }
            aria-label="Message"
            className="no-focus-ring flex-1 min-w-0 resize-none bg-transparent py-2 text-base sm:text-sm leading-6 text-text-primary placeholder:text-text-light disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label={loading ? "Waiting for reply" : "Send message"}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-150 ${
              canSend
                ? "bg-primary text-white shadow-brand-sm hover:bg-primary-dark hover:shadow-brand-md active:scale-90"
                : loading
                  ? "bg-primary-fade text-primary cursor-wait"
                  : "bg-disabled-bg text-disabled-text cursor-not-allowed"
            }`}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowUp className="w-5 h-5" />
            )}
          </button>
        </div>
        <p className="mt-2 text-xs text-text-light text-center">
          {ready
            ? "Answers are based only on your uploaded content. Shift + Enter for a new line."
            : "Upload a document, website URL, or YouTube link to begin."}
        </p>
      </form>
    </div>
  );
}
