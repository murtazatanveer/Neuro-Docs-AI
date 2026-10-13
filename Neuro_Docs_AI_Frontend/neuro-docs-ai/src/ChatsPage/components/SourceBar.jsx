import { useState } from "react";
import { Download, FileText, Link2, Video, Loader2 } from "lucide-react";
import { downloadDocument } from "../../Config/api";

/* =========================================================
   Source chip — with real download action
   ========================================================= */
export default function SourceBar({ sources }) {
  /* Track which source is currently downloading */
  const [downloadingId, setDownloadingId] = useState(null);

  const handleDownload = async (source) => {
    const docId = source.documentId || source.namespace;
    if (!docId) {
      console.warn("No docId available for download:", source);
      return;
    }

    if (downloadingId) return; // prevent double-clicks
    setDownloadingId(docId);

    try {
      const { blob, fileName } = await downloadDocument(docId);

      /* Trigger a browser download */
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName || source.label || "document";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed:", err);
      /* Optional: show a toast/alert */
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="shrink-0 px-3 sm:px-5 py-2 border-b border-border-default bg-bg-light flex items-center gap-2 overflow-x-auto no-scrollbar animate-fade-in">
      <span className="text-xs font-medium text-text-secondary shrink-0">
        Sources
      </span>

      {sources.map((s, i) => {
        const docId = s.documentId || s.namespace;
        const isDownloading = downloadingId === docId;

        return (
          <span
            key={i}
            className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-bg border border-border-default text-xs text-text-secondary shrink-0 hover:border-primary/40 transition-colors"
          >
            <SourceIcon type={s.type} />
            <span className="truncate max-w-[140px] sm:max-w-[200px]">
              {s.label}
            </span>

            <button
              onClick={() => handleDownload(s)}
              disabled={isDownloading}
              className="w-5 h-5 rounded-md flex items-center justify-center text-text-light hover:text-primary hover:bg-primary-fade transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={`Download ${s.label}`}
              title={isDownloading ? "Downloading…" : "Download"}
            >
              {isDownloading ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Download className="w-3 h-3" />
              )}
            </button>
          </span>
        );
      })}
    </div>
  );
}

/* ---------- Source type icon ---------- */
function SourceIcon({ type }) {
  if (type === "youtube") return <Video className="w-3.5 h-3.5 text-error" />;
  if (type === "url") return <Link2 className="w-3.5 h-3.5 text-info" />;
  return <FileText className="w-3.5 h-3.5 text-primary" />;
}
