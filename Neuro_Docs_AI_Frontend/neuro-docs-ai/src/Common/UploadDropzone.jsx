import { useRef, useState } from "react";
import { Upload } from "lucide-react";

import { ACCEPT_ATTRIBUTE } from "./documentUpload";

export default function UploadDropzone({
  onFiles,
  disabled = false,
  multiple = true,
  title = "Drag & drop files here",
  hint = "or click to browse · PDF, DOCX, TXT, MD · up to 12 MB each",
  compact = false,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList) => {
    if (disabled) return;
    const files = Array.from(fileList || []);
    if (files.length) onFiles(files);
  };

  return (
    <label
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(event) => {
        if (disabled) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
      className={`block rounded-xl border-2 border-dashed text-center transition-colors ${
        compact ? "px-4 py-6" : "px-4 py-8"
      } ${
        disabled
          ? "cursor-not-allowed border-border-default bg-bg-light opacity-60"
          : dragging
            ? "cursor-copy border-primary bg-primary-fade"
            : "cursor-pointer border-border-default bg-bg hover:border-primary hover:bg-primary-fade"
      }`}
      aria-label={title}
    >
      <Upload className="w-7 h-7 text-primary mx-auto mb-2" />
      <div className="text-sm font-medium text-text-primary">
        {dragging ? "Drop to upload" : title}
      </div>
      <div className="mt-1 text-[11px] text-text-light">{hint}</div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        multiple={multiple}
        disabled={disabled}
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </label>
  );
}
