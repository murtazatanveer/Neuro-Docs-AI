export const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt", ".md"];
export const MAX_SIZE_BYTES = 12 * 1024 * 1024; // 12 MB
export const ACCEPT_ATTRIBUTE = ALLOWED_EXTENSIONS.join(",");

export function validateDocumentFile(file) {
  if (!file) return "No file selected.";

  const name = String(file.name || "").toLowerCase();
  const hasAllowedExtension = ALLOWED_EXTENSIONS.some((ext) =>
    name.endsWith(ext),
  );

  if (!hasAllowedExtension) {
    return "Only .pdf, .docx, .txt, and .md files are supported.";
  }
  if (!file.size) {
    return "This file is empty.";
  }
  if (file.size > MAX_SIZE_BYTES) {
    return "File is too large. Maximum size is 12 MB.";
  }

  return null;
}

export function formatFileSize(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export function fileIdentity(file) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}
