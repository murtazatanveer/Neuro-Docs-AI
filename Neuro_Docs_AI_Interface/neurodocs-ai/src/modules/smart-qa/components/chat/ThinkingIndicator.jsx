import { Sparkles } from "lucide-react";
import Skeleton from "../shared/Skeleton";

export default function ThinkingIndicator() {
  return (
    <div className="flex gap-3" aria-live="polite" aria-label="AI is thinking">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-support-navy/15 text-support-navy dark:bg-support-navy/25 dark:text-support-gold">
        <Sparkles size={18} className="animate-pulse" />
      </div>

      <div className="w-full max-w-md space-y-2 rounded-2xl rounded-tl-md border border-light-border bg-light-bg-card p-4 dark:border-dark-border dark:bg-dark-bg-card">
        <div className="flex items-center gap-2 text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">
          <span className="inline-flex gap-1">
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary-accent [animation-delay:-0.2s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary-accent [animation-delay:-0.1s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary-accent" />
          </span>
          NeuroDocs AI is thinking...
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}
