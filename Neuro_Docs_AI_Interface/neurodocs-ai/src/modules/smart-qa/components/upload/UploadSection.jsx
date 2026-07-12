import { useRef, useState } from "react";
import { CloudUpload, FileUp, FolderOpen } from "lucide-react";
import { FILE_TYPES } from "../../data/mockData";
import EmptyState from "../shared/EmptyState";
import UploadedFileCard from "./UploadedFileCard";
import UrlInputs from "./UrlInputs";

export default function UploadSection({
  files,
  onAddFiles,
  onAddUrl,
  onRemoveFile,
  embedded = false,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleBrowse = () => inputRef.current?.click();

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    if (event.dataTransfer.files?.length) {
      onAddFiles(event.dataTransfer.files);
    }
  };

  const handleFileChange = (event) => {
    if (event.target.files?.length) {
      onAddFiles(event.target.files);
      event.target.value = "";
    }
  };

  return (
    <section
      className={
        embedded
          ? "p-4 sm:p-6"
          : "rounded-2xl border border-light-border bg-light-bg-card p-4 shadow-[0_4px_20px_var(--tw-shadow-color)] shadow-light-shadow sm:p-5 dark:border-dark-border dark:bg-dark-bg-card dark:shadow-dark-shadow"
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-light-text-primary dark:text-dark-text-primary">
            Upload Content
          </h2>
          <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
            PDF, Word, text files, websites, and YouTube links
          </p>
        </div>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-all duration-200 sm:px-6 ${
          isDragging
            ? "border-primary-accent bg-primary-accent/10"
            : "border-light-border bg-light-bg-input/70 hover:border-primary-accent/40 dark:border-dark-border dark:bg-dark-bg-input/70"
        }`}
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-accent/10">
          <CloudUpload size={28} className="text-primary-accent" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-light-text-primary dark:text-dark-text-primary">
          Drag &amp; drop your files here
        </h3>
        <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">
          Supports PDF, Word (.doc, .docx), and text (.txt) files
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleBrowse}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary-accent px-4 text-sm font-semibold text-primary-dark transition-colors duration-200 hover:bg-primary-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/40"
          >
            <FolderOpen size={16} />
            Browse Files
          </button>
          <span className="text-xs text-light-text-tertiary dark:text-dark-text-tertiary">
            or drop files anywhere in this area
          </span>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={[FILE_TYPES.pdf.accept, FILE_TYPES.docx.accept, FILE_TYPES.txt.accept].join(",")}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      <div className="mt-4">
        <UrlInputs onAddUrl={onAddUrl} />
      </div>

      <div className="mt-5 space-y-3">
        {files.length === 0 ? (
          <EmptyState
            icon={FileUp}
            title="No uploaded content yet"
            description="Upload documents or add website and YouTube links to start asking questions about your material."
            className="py-8"
          />
        ) : (
          files.map((file) => (
            <UploadedFileCard key={file.id} file={file} onRemove={onRemoveFile} />
          ))
        )}
      </div>
    </section>
  );
}
