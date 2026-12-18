import { useEffect } from "react";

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

  if (!ready) return null;

  const canSend = !loading && value.trim().length > 0;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <div className="shrink-0 px-4 sm:px-6 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] bg-bg">
      <form onSubmit={onSubmit} className="max-w-3xl mx-auto">
        <div
          className={`flex items-end gap-2 rounded-xl border p-2 pl-4 transition-[border-color,background-color,box-shadow] duration-150 ${
            ready
              ? "bg-card border-border-input shadow-card focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
              : "bg-bg-light border-border-default cursor-not-allowed"
          }`}
        >
          <textarea
            ref={inputRef}
            name="prompt"
            autoComplete="off"
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!ready}
            placeholder={
              !ready
                ? "Add a source to ask questions…"
                : "Ask about this source…"
            }
            aria-label="Message"
            className="chat-input-field flex-1 min-w-0 resize-none bg-transparent py-2 font-mono text-base sm:text-sm font-normal leading-normal text-text-primary placeholder:text-text-light focus:outline-none disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label={loading ? "Waiting for reply" : "Send message"}
            className={`h-10 px-4 rounded-full flex items-center justify-center shrink-0 text-xs font-medium leading-none transition-[background-color,color,transform,box-shadow] duration-150 ${
              canSend
                ? "bg-primary text-white shadow-frap hover:bg-primary-dark active:scale-[0.98] active:shadow-none cursor-pointer"
                : loading
                  ? "bg-primary-fade text-brand cursor-wait"
                  : "bg-disabled-bg text-disabled-text cursor-not-allowed"
            }`}
          >
            {loading ? "Sending…" : "Send"}
          </button>
        </div>
        <p className="mt-1.5 text-[11px] font-normal leading-normal text-text-light text-center flex flex-wrap items-center justify-center gap-1">
          {ready ? (
            <>
              <span>Grounded in your attached source</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <span>Press</span>
                <kbd className="px-1 py-0.5 rounded border border-border-default bg-card font-mono text-[10px] leading-none text-text-secondary">
                  Shift
                </kbd>
                <span>+</span>
                <kbd className="px-1 py-0.5 rounded border border-border-default bg-card font-mono text-[10px] leading-none text-text-secondary">
                  Enter
                </kbd>
                <span>for a new line</span>
              </span>
            </>
          ) : (
            <span>
              Attach a document, webpage, or YouTube video to start asking
            </span>
          )}
        </p>
      </form>
    </div>
  );
}
