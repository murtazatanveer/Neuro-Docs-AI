import { SendHorizonal } from "lucide-react";

export default function ChatInput({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder = "Ask a question about your uploaded content...",
  embedded = false,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(value);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`shrink-0 border-t border-light-border p-4 dark:border-dark-border ${
        embedded
          ? "bg-light-bg-page dark:bg-dark-bg-page"
          : "bg-light-bg-page dark:bg-dark-bg-page"
      }`}
    >
      <div className="flex items-end gap-2">
        <label htmlFor="chat-input" className="sr-only">
          Ask a question
        </label>
        <textarea
          id="chat-input"
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSubmit(value);
            }
          }}
          disabled={disabled}
          placeholder={placeholder}
          className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-light-border bg-light-bg-input px-4 py-2.5 text-sm text-light-text-primary transition-all duration-200 placeholder:text-light-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 disabled:opacity-60 dark:border-dark-border dark:bg-dark-bg-input dark:text-dark-text-primary dark:placeholder:text-dark-text-tertiary"
        />
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-accent text-primary-dark transition-all duration-200 hover:bg-primary-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SendHorizonal size={18} />
        </button>
      </div>
    </form>
  );
}
