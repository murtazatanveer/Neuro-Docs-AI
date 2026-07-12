import { X } from "lucide-react";
import Skeleton from "../shared/Skeleton";
import SourceCard from "./SourceCard";
import SourcesEmptyState from "./SourcesEmptyState";

function SourcesSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="rounded-xl border border-light-border p-4 dark:border-dark-border"
        >
          <div className="flex gap-3">
            <Skeleton className="h-9 w-9 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function SourcesPanel({
  sources,
  isLoading,
  onClose,
  showClose = false,
}) {
  return (
    <aside className="flex h-full flex-col rounded-2xl border border-light-border bg-light-bg-card shadow-[0_4px_20px_var(--tw-shadow-color)] shadow-light-shadow dark:border-dark-border dark:bg-dark-bg-card dark:shadow-dark-shadow">
      <div className="flex items-start justify-between border-b border-light-border px-4 py-4 dark:border-dark-border">
        <div>
          <h2 className="text-lg font-semibold text-light-text-primary dark:text-dark-text-primary">
            Sources
          </h2>
          <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
            References from the selected AI response
          </p>
        </div>

        {showClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sources panel"
            className="rounded-lg p-1.5 text-light-text-tertiary transition-colors duration-200 hover:bg-light-hover hover:text-light-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 dark:text-dark-text-tertiary dark:hover:bg-dark-hover dark:hover:text-dark-text-primary"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="smart-qa-scroll flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <SourcesSkeleton />
        ) : sources.length === 0 ? (
          <SourcesEmptyState />
        ) : (
          <div className="space-y-3">
            {sources.map((source) => (
              <SourceCard key={source.id} source={source} />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
