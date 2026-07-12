import { ExternalLink } from "lucide-react";

export default function InlineSources({ sources, isActive, onViewSources }) {
  return (
    <button
      type="button"
      onClick={onViewSources}
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 ${
        isActive
          ? "bg-primary-accent/15 text-primary-accent ring-1 ring-primary-accent/25"
          : "bg-light-hover text-light-text-secondary hover:bg-light-highlight hover:text-light-text-primary dark:bg-dark-hover dark:text-dark-text-secondary dark:hover:bg-dark-highlight dark:hover:text-dark-text-primary"
      }`}
    >
      <ExternalLink size={12} />
      {sources.length} source{sources.length === 1 ? "" : "s"} referenced
    </button>
  );
}
