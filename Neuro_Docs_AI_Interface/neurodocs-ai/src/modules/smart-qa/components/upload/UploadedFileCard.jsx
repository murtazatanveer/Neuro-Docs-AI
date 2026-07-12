import { CheckCircle2, Trash2 } from "lucide-react";
import FileTypeIcon from "../shared/FileTypeIcon";
import { getFileTypeLabel } from "../../utils/fileTypes";
import UploadProgress from "./UploadProgress";

export default function UploadedFileCard({ file, onRemove }) {
  const isUploading = file.status === "uploading";
  const isSuccess = file.status === "success";

  return (
    <article className="group rounded-xl border border-light-border bg-light-bg-card p-4 transition-all duration-200 hover:border-primary-accent/30 hover:shadow-[0_4px_20px_var(--tw-shadow-color)] hover:shadow-light-shadow dark:border-dark-border dark:bg-dark-bg-card dark:hover:border-primary-accent/30 dark:hover:shadow-dark-shadow">
      <div className="flex items-start gap-3">
        <FileTypeIcon type={file.type} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="truncate text-sm font-semibold text-light-text-primary dark:text-dark-text-primary">
                {file.name}
              </h4>
              <p className="mt-0.5 text-xs text-light-text-tertiary dark:text-dark-text-tertiary">
                {getFileTypeLabel(file.type)} · {file.size} · {file.uploadedAt}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRemove(file.id)}
              aria-label={`Remove ${file.name}`}
              className="rounded-lg p-1.5 text-light-text-tertiary transition-colors duration-200 hover:bg-light-hover hover:text-status-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/30 dark:text-dark-text-tertiary dark:hover:bg-dark-hover"
            >
              <Trash2 size={16} />
            </button>
          </div>

          {isUploading && <UploadProgress progress={file.progress ?? 0} />}

          {isSuccess && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-status-success/10 px-2.5 py-1 text-xs font-medium text-status-success">
              <CheckCircle2 size={14} aria-hidden="true" />
              Upload complete
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
