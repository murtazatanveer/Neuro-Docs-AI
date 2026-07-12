import { Clock3, MessageSquare, Trash2 } from "lucide-react";

export default function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
}) {
  return (
    <div
      className={`group flex items-start gap-1 rounded-xl border transition-all duration-200 ${
        isActive
          ? "border-primary-accent/40 bg-primary-accent/10 shadow-sm"
          : "border-transparent bg-transparent hover:border-light-border hover:bg-light-hover dark:hover:border-dark-border dark:hover:bg-dark-hover"
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(conversation.id)}
        className="min-w-0 flex-1 rounded-xl px-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30"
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

      <button
        type="button"
        onClick={() => onDelete(conversation.id)}
        aria-label={`Delete ${conversation.title}`}
        className="mt-2 mr-2 shrink-0 rounded-lg p-1.5 text-light-text-tertiary opacity-0 transition-all duration-200 hover:bg-status-error/10 hover:text-status-error focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-error/30 group-hover:opacity-100 dark:text-dark-text-tertiary"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
