import { Clock3, MessageSquare } from "lucide-react";

export default function ConversationItem({
  conversation,
  isActive,
  onSelect,
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(conversation.id)}
      className={`w-full rounded-xl border px-3 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 ${
        isActive
          ? "border-primary-accent/40 bg-primary-accent/10 shadow-sm"
          : "border-transparent bg-transparent hover:border-light-border hover:bg-light-hover dark:hover:border-dark-border dark:hover:bg-dark-hover"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            isActive
              ? "bg-primary-accent text-primary-dark"
              : "bg-light-hover text-light-text-secondary dark:bg-dark-hover dark:text-dark-text-secondary"
          }`}
        >
          <MessageSquare size={15} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-light-text-primary dark:text-dark-text-primary">
            {conversation.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-light-text-tertiary dark:text-dark-text-tertiary">
            <span>{conversation.date}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 size={12} />
              {conversation.updatedAt}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
