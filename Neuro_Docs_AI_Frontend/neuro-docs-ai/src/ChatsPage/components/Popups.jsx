import { useState } from "react";
import {
  X,
  Loader2,
  Upload,
  FileText,
  Link2,
  Video,
  Check,
  Trash2,
} from "lucide-react";
import {
  uploadDocument,
  ingestWebLink,
  ingestYoutube,
  getUiMessage,
} from "../../Config/api";
import { validateDocumentFile } from "../../Common/documentUpload";

/* =========================================================
   Shared shell
   ========================================================= */
function PopupShell({
  children,
  onClose,
  icon: Icon,
  title,
  subtitle,
  accentColor = "text-primary",
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-overlay animate-fade-in">
      <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-card rounded-2xl shadow-brand-lg border border-border-default p-5 sm:p-6 animate-scale-in">
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-fade flex items-center justify-center shrink-0">
              <Icon className={`w-5 h-5 ${accentColor}`} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-text-primary">
                {title}
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 -mr-1.5 -mt-1 rounded-lg flex items-center justify-center text-text-light hover:text-text-primary hover:bg-bg-light transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* =========================================================
   1) Document popup — real backend upload
   ========================================================= */
export function DocumentPopup({ onClose, onAdd }) {
  const [status, setStatus] = useState("idle"); // "idle" | "uploading" | "error"
  const [error, setError] = useState("");
  const [currentFileName, setCurrentFileName] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setCurrentFileName(file.name);

    // 1. Client-side validation
    const validationError = validateDocumentFile(file);
    if (validationError) {
      setStatus("error");
      setError(validationError);
      return;
    }

    // 2. Upload
    setStatus("uploading");

    try {
      const response = await uploadDocument(file);

      if (!response?.success) {
        throw new Error(getUiMessage(response, "Upload failed. Please try again."));
      }

      // 3. Hand off to ChatsPage (reloads real chats from backend)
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
      icon={FileText}
      title="Upload a document"
      subtitle="PDF, DOCX, TXT, MD — up to 12 MB"
    >
      <label className={`block ${busy ? "cursor-wait" : "cursor-pointer"}`}>
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            busy
              ? "border-primary bg-primary-fade"
              : "border-border-default hover:border-primary hover:bg-primary-fade"
          }`}
        >
          {busy ? (
            <>
              <Loader2 className="w-7 h-7 text-primary mx-auto mb-2 animate-spin" />
              <div className="text-sm font-medium text-text-primary">
                Uploading & embedding…
              </div>
              {currentFileName && (
                <div className="text-xs text-text-secondary mt-1 truncate max-w-[240px] mx-auto">
                  {currentFileName}
                </div>
              )}
              <div className="text-[11px] text-text-light mt-2">
                This can take a few seconds for larger documents.
              </div>
            </>
          ) : (
            <>
              <Upload className="w-7 h-7 text-primary mx-auto mb-2" />
              <div className="text-sm font-medium text-text-primary">
                Click to upload
              </div>
              <div className="text-xs text-text-light mt-1">
                PDF, DOCX, TXT, MD · max 12 MB
              </div>
            </>
          )}
        </div>
        <input
          type="file"
          accept=".pdf,.docx,.txt,.md"
          onChange={handleFile}
          className="hidden"
          disabled={busy}
        />
      </label>

      {error && (
        <div className="mt-3 px-3 py-2 rounded-lg bg-error/10 border border-error/30 text-error text-xs">
          {error}
        </div>
      )}

      <p className="mt-3 text-xs text-text-light text-center">
        Content is processed locally and indexed for this chat only.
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
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }
    try {
      new URL(normalizedUrl);
    } catch {
      return setError("That doesn't look like a valid URL.");
    }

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
      icon={Link2}
      title="Add a website"
      subtitle="Paste an article or page URL"
    >
      <form onSubmit={handleSubmit}>
        <label className="block text-xs font-medium text-text-primary mb-1.5">
          Website URL
        </label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/article"
          autoFocus
          className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-border-default text-base sm:text-sm text-text-primary placeholder:text-text-light focus:border-border-focused focus:outline-none focus:ring-4 focus:ring-primary/15 transition"
        />

        {error && <p className="mt-2 text-xs text-error">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full py-2.5 rounded-lg bg-primary hover:bg-primary-dark active:scale-[0.99] text-white text-sm font-semibold transition-all disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Extracting…
            </>
          ) : (
            "Add Website"
          )}
        </button>
      </form>
    </PopupShell>
  );
}

/* =========================================================
   3) YouTube popup
   ========================================================= */
export function YouTubePopup({ onClose, onAdd }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isValidYouTube =
    /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/i.test(url);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    let normalizedUrl = url.trim();
    if (!normalizedUrl) return setError("Please enter a YouTube URL.");
    if (!isValidYouTube)
      return setError("Please enter a valid YouTube video link.");
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    setLoading(true);
    try {
      const response = await ingestYoutube(normalizedUrl);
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
      icon={Video}
      title="Add a YouTube video"
      subtitle="Paste a YouTube video link"
      accentColor="text-error"
    >
      <form onSubmit={handleSubmit}>
        <label className="block text-xs font-medium text-text-primary mb-1.5">
          YouTube URL
        </label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://youtube.com/watch?v=…"
          autoFocus
          className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-border-default text-base sm:text-sm text-text-primary placeholder:text-text-light focus:border-border-focused focus:outline-none focus:ring-4 focus:ring-primary/15 transition"
        />

        <div className="flex items-center gap-2 mt-2 text-xs text-text-light">
          {isValidYouTube ? (
            <>
              <Check className="w-3.5 h-3.5 text-primary" />
              <span className="text-primary">Valid YouTube link</span>
            </>
          ) : (
            <>
              <Video className="w-3.5 h-3.5" />
              <span>Paste a YouTube video URL</span>
            </>
          )}
        </div>

        {error && <p className="mt-2 text-xs text-error">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full py-2.5 rounded-lg bg-primary hover:bg-primary-dark active:scale-[0.99] text-white text-sm font-semibold transition-all disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Fetching transcript…
            </>
          ) : (
            "Add YouTube Video"
          )}
        </button>
      </form>
    </PopupShell>
  );
}

/* =========================================================
   4) Confirm delete popup
   ========================================================= */
export function ConfirmDeletePopup({ onCancel, onConfirm, loading = false }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-overlay animate-fade-in">
      <div className="w-full max-w-sm bg-card rounded-2xl shadow-brand-lg border border-border-default p-6 animate-scale-in">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-error/10 flex items-center justify-center shrink-0">
            {loading ? (
              <Loader2 className="w-5 h-5 text-error animate-spin" />
            ) : (
              <Trash2 className="w-5 h-5 text-error" />
            )}
          </div>
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              {loading ? "Deleting chat…" : "Delete this chat?"}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              {loading
                ? "Please wait while we remove the document and its history."
                : "This action can't be undone. The chat and its sources will be removed."}
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-lg border border-border-default text-sm font-medium text-text-primary hover:bg-bg-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-error hover:bg-error/90 active:scale-[0.98] text-white text-sm font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 min-w-[96px] justify-center"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting…
              </>
            ) : (
              "Delete"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
