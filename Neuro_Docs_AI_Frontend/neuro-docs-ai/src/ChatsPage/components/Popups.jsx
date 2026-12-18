import { useState, useEffect } from "react";
import {
  uploadDocument,
  ingestWebLink,
  ingestYoutube,
  getUiMessage,
} from "../../Configuration/api";
import { validateDocumentFile } from "../../Common/Utils/documentUpload";

/* =========================================================
   Shared modal shell (blurred backdrop, overscroll-contain)
   ========================================================= */
function PopupShell({ children, onClose, title, subtitle }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-overlay backdrop-blur-sm animate-fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain bg-card border border-border-default rounded-xl shadow-modal p-6 animate-scale-in"
      >
        <div className="flex items-start justify-between gap-3 mb-6">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-brand leading-normal">
              {title}
            </h2>
            <p className="text-xs font-normal leading-normal text-text-secondary mt-1">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-border-default text-xs font-medium leading-none text-text-secondary hover:text-text-primary hover:bg-bg-light active:scale-[0.98] transition-[background-color,color,transform] duration-150 shrink-0 cursor-pointer"
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* =========================================================
   1) Document popup
   ========================================================= */
export function DocumentPopup({ onClose, onAdd }) {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [currentFileName, setCurrentFileName] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setCurrentFileName(file.name);

    const validationError = validateDocumentFile(file);
    if (validationError) {
      setStatus("error");
      setError(validationError);
      return;
    }

    setStatus("uploading");

    try {
      const response = await uploadDocument(file);

      if (!response?.success) {
        throw new Error(
          getUiMessage(response, "Upload failed. Please try again."),
        );
      }

      await onAdd(getUiMessage(response, "Document uploaded successfully."));
    } catch (err) {
      setStatus("error");
      setError(err?.message || "Upload failed. Please try again.");
    }
  };

  const busy = status === "uploading";

  return (
    <PopupShell
      onClose={busy ? () => {} : onClose}
      title="Upload a document"
      subtitle="PDF, DOCX, TXT, MD · up to 12 MB"
    >
      <label className={`block ${busy ? "cursor-wait" : "cursor-pointer"}`}>
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors duration-200 ${
            busy
              ? "border-primary bg-primary-fade"
              : "border-border-input bg-bg hover:border-primary hover:bg-primary-fade"
          }`}
        >
          {busy ? (
            <>
              <div className="text-sm font-medium text-text-primary">
                Uploading and indexing…
              </div>
              {currentFileName && (
                <div className="text-xs text-text-secondary mt-1 truncate max-w-60 mx-auto">
                  {currentFileName}
                </div>
              )}
              <div className="text-xs text-text-light mt-2">
                Larger documents can take a few seconds
              </div>
            </>
          ) : (
            <>
              <div className="text-sm font-medium text-text-primary">
                Choose a file
              </div>
              <div className="text-xs text-text-secondary mt-1">
                PDF, DOCX, TXT, MD · max 12 MB
              </div>
            </>
          )}
        </div>
        <input
          type="file"
          name="document"
          accept=".pdf,.docx,.txt,.md"
          onChange={handleFile}
          className="hidden"
          disabled={busy}
        />
      </label>

      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="mt-3 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
        >
          {error}
        </div>
      )}

      <p className="mt-4 text-xs text-text-light text-center">
        Indexed privately for this conversation
      </p>
    </PopupShell>
  );
}

/* =========================================================
   2) Website popup
   ========================================================= */
export function WebsitePopup({ onClose, onAdd }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    let normalizedUrl = url.trim();
    if (!normalizedUrl) return setError("Please enter a website URL.");
    if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }
    let parsed;
    try {
      parsed = new URL(normalizedUrl);
    } catch {
      return setError("That doesn't look like a valid URL.");
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return setError("Only http and https website links are supported.");
    }
    normalizedUrl = parsed.href;

    setLoading(true);
    try {
      const response = await ingestWebLink(normalizedUrl);
      if (!response?.success) {
        throw new Error(
          getUiMessage(response, "Failed to import website. Please try again."),
        );
      }
      await onAdd(getUiMessage(response, "Website imported successfully."));
    } catch (err) {
      setError(err?.message || "Failed to import website. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PopupShell
      onClose={loading ? () => {} : onClose}
      title="Add a website"
      subtitle="Paste a website URL"
    >
      <form onSubmit={handleSubmit}>
        <label
          htmlFor="website-url-input"
          className="block text-xs font-bold leading-normal text-text-secondary mb-2"
        >
          Website URL
        </label>
        <input
          id="website-url-input"
          name="websiteUrl"
          type="url"
          autoComplete="off"
          spellCheck={false}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/article…"
          className="w-full px-3 py-2.5 rounded-lg bg-input border border-border-input text-base sm:text-sm text-text-primary placeholder:text-text-light focus:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors duration-150"
        />

        {error && (
          <p
            role="alert"
            aria-live="polite"
            className="mt-3 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-5 w-full py-2.5 px-5 rounded-full bg-primary hover:bg-primary-dark active:scale-[0.98] text-white text-sm font-medium leading-none transition-[background-color,transform] duration-150 disabled:opacity-60 flex items-center justify-center cursor-pointer"
        >
          {loading ? "Extracting…" : "Add website"}
        </button>
      </form>
    </PopupShell>
  );
}

/* =========================================================
   3) YouTube popup
   ========================================================= */
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

function parseYoutubeUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return null;
  const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!YOUTUBE_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    if (!parsed.pathname || parsed.pathname === "/") {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

export function YouTubePopup({ onClose, onAdd }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const parsedYoutubeUrl = parseYoutubeUrl(url);
  const isValidYouTube = Boolean(parsedYoutubeUrl);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!url.trim()) return setError("Please enter a YouTube URL.");
    if (!parsedYoutubeUrl) {
      return setError("Please enter a valid YouTube video link.");
    }

    setLoading(true);
    try {
      const response = await ingestYoutube(parsedYoutubeUrl);
      if (!response?.success) {
        throw new Error(
          getUiMessage(
            response,
            "Failed to import YouTube video. Please try again.",
          ),
        );
      }
      await onAdd(
        getUiMessage(response, "YouTube video imported successfully."),
      );
    } catch (err) {
      setError(
        err?.message || "Failed to import YouTube video. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PopupShell
      onClose={loading ? () => {} : onClose}
      title="Add a YouTube video"
      subtitle="Paste a YouTube video link"
    >
      <form onSubmit={handleSubmit}>
        <label
          htmlFor="youtube-url-input"
          className="block text-xs font-bold leading-normal text-text-secondary mb-2"
        >
          YouTube URL
        </label>
        <input
          id="youtube-url-input"
          name="youtubeUrl"
          type="url"
          autoComplete="off"
          spellCheck={false}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://youtube.com/watch?v=…"
          className="w-full px-3 py-2.5 rounded-lg bg-input border border-border-input text-base sm:text-sm text-text-primary placeholder:text-text-light focus:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors duration-150"
        />

        <div className="mt-2 text-xs text-text-secondary">
          {isValidYouTube ? (
            <span className="text-brand font-medium">Valid YouTube link</span>
          ) : (
            <span>Paste a YouTube video URL</span>
          )}
        </div>

        {error && (
          <p
            role="alert"
            aria-live="polite"
            className="mt-3 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-5 w-full py-2.5 px-5 rounded-full bg-primary hover:bg-primary-dark active:scale-[0.98] text-white text-sm font-medium leading-none transition-[background-color,transform] duration-150 disabled:opacity-60 flex items-center justify-center cursor-pointer"
        >
          {loading ? "Fetching transcript…" : "Add YouTube video"}
        </button>
      </form>
    </PopupShell>
  );
}

/* =========================================================
   4) Confirm delete popup (blurred backdrop)
   ========================================================= */
export function ConfirmDeletePopup({ onCancel, onConfirm, loading = false }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-overlay backdrop-blur-sm animate-fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Delete conversation"
        className="w-full max-w-sm bg-card border border-border-default rounded-xl shadow-modal p-6 overscroll-contain animate-scale-in"
      >
        <div className="mb-6">
          <h2 className="text-base font-bold leading-normal text-text-primary">
            {loading ? "Deleting conversation…" : "Delete this conversation?"}
          </h2>
          <p className="text-xs font-normal text-text-secondary mt-1 leading-normal">
            {loading
              ? "Removing the attached source and chat history"
              : "This action can't be undone. The conversation and its source will be permanently removed."}
          </p>
        </div>

        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-5 py-2 rounded-full border border-border-default text-sm font-medium leading-none text-text-primary hover:bg-bg-light active:scale-[0.98] transition-[background-color,transform] duration-150 disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2 rounded-full bg-error hover:opacity-90 active:scale-[0.98] text-white text-sm font-medium leading-none transition-[opacity,transform] duration-150 disabled:opacity-60 flex items-center min-w-24 justify-center cursor-pointer"
          >
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
