import { Lightbulb } from "lucide-react";
import { MOCK_SUGGESTED_QUESTIONS } from "../../data/mockData";

export default function SuggestedQuestions({
  onSelect,
  disabled = false,
  embedded = false,
}) {
  return (
    <div
      className={`mt-6 ${embedded ? "" : "border-t border-light-border px-4 py-3 dark:border-dark-border"}`}
    >
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-light-text-tertiary dark:text-dark-text-tertiary">
        <Lightbulb size={14} className="text-primary-accent" />
        Suggested Questions
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {MOCK_SUGGESTED_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(question)}
            className="shrink-0 rounded-full border border-light-border bg-light-bg-input px-3 py-1.5 text-xs text-light-text-secondary transition-all duration-200 hover:border-primary-accent/40 hover:bg-light-highlight hover:text-light-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 disabled:cursor-not-allowed disabled:opacity-60 dark:border-dark-border dark:bg-dark-bg-input dark:text-dark-text-secondary dark:hover:bg-dark-highlight dark:hover:text-dark-text-primary"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}
