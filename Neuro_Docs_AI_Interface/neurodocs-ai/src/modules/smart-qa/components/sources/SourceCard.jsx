import { ExternalLink } from "lucide-react";
import FileTypeIcon from "../shared/FileTypeIcon";
import { getFileTypeLabel } from "../../utils/fileTypes";

export default function SourceCard({ source }) {
  return (
    <article className="rounded-xl border border-light-border bg-light-bg-input p-4 transition-all duration-200 hover:border-primary-accent/30 hover:shadow-sm dark:border-dark-border dark:bg-dark-bg-input">
      <div className="flex items-start gap-3">
        <FileTypeIcon type={source.fileType} />

        <div className="min-w-0 flex-1">
          <h4 className="truncate text-sm font-semibold text-light-text-primary dark:text-dark-text-primary">
            {source.documentName}
          </h4>
          <p className="mt-0.5 text-xs text-light-text-tertiary dark:text-dark-text-tertiary">
            {getFileTypeLabel(source.fileType)} · {source.reference}
          </p>

          <blockquote className="mt-3 rounded-lg border-l-2 border-primary-accent bg-light-highlight px-3 py-2 text-xs italic leading-relaxed text-light-text-secondary dark:bg-dark-highlight dark:text-dark-text-secondary">
            {source.snippet}
          </blockquote>

          <button
            type="button"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-accent transition-colors duration-200 hover:text-primary-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30"
          >
            <ExternalLink size={14} />
            View Source
          </button>
        </div>
      </div>
    </article>
  );
}
