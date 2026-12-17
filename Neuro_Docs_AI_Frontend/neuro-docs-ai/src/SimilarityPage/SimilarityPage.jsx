import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  FileText,
  GitCompare,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";

import ComparisonProgress from "./components/ComparisonProgress";
import SimilarityResults from "./components/SimilarityResults";
import UploadDropzone from "../Common/UploadDropzone";
import {
  fileIdentity,
  formatFileSize,
  validateDocumentFile,
} from "../Common/documentUpload";
import { compareDocuments } from "../Config/api";

const MAX_DOCUMENTS = 5;
const MAX_TOTAL_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB combined

function statusLabel(item) {
  if (item.status === "done") return "Compared";
  if (item.status === "error") return item.error || "Comparison failed";
  return "Ready to compare";
}

function statusIcon(item) {
  if (item.status === "done") return <Check className="w-4 h-4" />;
  if (item.status === "error") return <AlertCircle className="w-4 h-4" />;
  return <FileText className="w-4 h-4" />;
}

export default function SimilarityPage() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [stage, setStage] = useState("idle"); // idle | comparing
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const resultsRef = useRef(null);

  const busy = stage !== "idle";
  const totalSize = items.reduce((sum, item) => sum + item.size, 0);

  /* Scroll to results when a comparison finishes */
  useEffect(() => {
    if (!result) return;
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);

  /* =========================================================
     File selection
     ========================================================= */
  const handleAddFiles = (files) => {
    if (busy) return;

    setError("");
    setResult(null);

    const existingKeys = new Set(items.map((item) => item.key));
    const additions = [];
    let limitReached = false;

    for (const file of files) {
      if (items.length + additions.length >= MAX_DOCUMENTS) {
        limitReached = true;
        break;
      }

      const key = fileIdentity(file);
      if (existingKeys.has(key)) continue;

      const validationError = validateDocumentFile(file);
      if (validationError) {
        setError(`${file.name}: ${validationError}`);
        continue;
      }

      existingKeys.add(key);
      additions.push({
        key,
        file,
        name: file.name,
        size: file.size,
        status: "ready",
        docId: "",
        totalChunks: 0,
        totalWords: 0,
        error: "",
      });
    }

    if (limitReached) {
      setError(
        `You can compare up to ${MAX_DOCUMENTS} documents at a time.`,
      );
    }

    if (additions.length > 0) {
      setItems((previous) => [...previous, ...additions]);
    }
  };

  const handleRemoveItem = (key) => {
    if (busy) return;
    setItems((previous) => previous.filter((item) => item.key !== key));
    setResult(null);
    setError("");
  };

  const handleClearAll = () => {
    if (busy) return;
    setItems([]);
    setResult(null);
    setError("");
  };

  /* =========================================================
     Direct multi-file compare (POST /similarity/compare)
     ========================================================= */
  const handleCompare = async () => {
    if (busy) return;

    if (items.length < 2) {
      setError("Add at least two documents to compare.");
      return;
    }

    if (totalSize > MAX_TOTAL_SIZE_BYTES) {
      setError("The selected files are too large together. Keep total size under 25 MB.");
      return;
    }

    setError("");
    setResult(null);
    setStage("comparing");

    try {
      const response = await compareDocuments(items.map((item) => item.file));

      if (!response?.success) {
        throw new Error(response?.message || "Comparison failed.");
      }

      const data = response.data ?? {};

      setItems((previous) =>
        previous.map((entry) => ({ ...entry, status: "done", error: "" })),
      );

      setResult({
        docNames: Array.isArray(data.docNames) ? data.docNames : [],
        overallScore: Number(data.overallScore) || 0,
        matchedSections: Array.isArray(data.matchedSections)
          ? data.matchedSections
          : [],
        explanation: String(data.explanation ?? "").trim(),
      });
    } catch (err) {
      setError(
        err?.message ||
          "Couldn't compare the selected documents. Please try again.",
      );
    } finally {
      setStage("idle");
    }
  };

  const handleReset = () => {
    setResult(null);
    setItems([]);
    setError("");
    setStage("idle");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* =========================================================
     Render
     ========================================================= */
  return (
    <div className="min-h-dvh w-full bg-bg flex flex-col">
      <header className="sticky top-0 z-30 shrink-0 h-14 sm:h-16 px-3 sm:px-5 flex items-center justify-between gap-3 border-b border-border-default bg-bg/90 backdrop-blur">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shadow-brand-sm shrink-0">
            <GitCompare className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold text-forest truncate">
              Document Similarity
            </h1>
            <p className="text-[11px] text-text-light truncate">
              Upload documents and compare their sections
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/chats")}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-border-default bg-bg text-[11px] sm:text-xs font-medium text-text-secondary hover:text-primary hover:border-primary/40 hover:bg-primary-fade transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Back to chats</span>
          <span className="sm:hidden">Chats</span>
        </button>
      </header>

      <main className="flex-1 min-h-0">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-7 sm:py-10">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fade border border-primary/20 text-primary text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Section-level comparison
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-semibold text-forest">
              Upload and compare documents
            </h2>
            <p className="mt-1.5 text-sm text-text-secondary max-w-2xl leading-relaxed">
              Add two or more files here. Each document is processed and indexed,
              then every section is compared against the others to find shared
              ideas.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4 sm:gap-5 items-start">
            {/* ================= Upload area ================= */}
            <section className="rounded-2xl border border-border-default bg-card shadow-brand-sm p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-text-primary">
                    Upload documents
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary leading-relaxed">
                    Drag files in, or click the zone to browse. You can add up to{" "}
                    {MAX_DOCUMENTS} documents.
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-primary/20 bg-primary-fade px-2.5 py-1 text-[11px] font-semibold text-primary">
                  {items.length} file{items.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-4">
                <UploadDropzone
                  onFiles={handleAddFiles}
                  disabled={busy}
                  multiple
                  title="Drop documents here"
                  hint="or click to browse · PDF, DOCX, TXT, MD · up to 12 MB each"
                />
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-text-light">
                    Files added
                  </p>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAll}
                      disabled={busy}
                      className="text-[11px] font-semibold text-text-light hover:text-error transition-colors disabled:opacity-50"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="mt-2 rounded-xl border border-dashed border-border-default bg-bg-light px-3 py-6 text-center">
                    <FileText className="w-5 h-5 text-text-light mx-auto" />
                    <p className="mt-2 text-[11px] text-text-secondary leading-relaxed">
                      No files added yet. Add at least two documents to start a
                      comparison.
                    </p>
                  </div>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {items.map((item) => (
                      <li
                        key={item.key}
                        className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                          item.status === "error"
                            ? "border-error/30 bg-error/5"
                            : item.status === "done"
                              ? "border-primary/25 bg-primary-fade/60"
                              : "border-border-default bg-bg"
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            item.status === "error"
                              ? "bg-error/10 text-error"
                              : item.status === "done"
                                ? "bg-primary text-white"
                                : "bg-primary-fade text-primary"
                          }`}
                        >
                          {statusIcon(item)}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-text-primary">
                            {item.name}
                          </p>
                          <p
                            className={`truncate text-[11px] ${
                              item.status === "error"
                                ? "text-error"
                                : item.status === "done"
                                  ? "text-primary"
                                  : "text-text-light"
                            }`}
                          >
                            {statusLabel(item)}
                          </p>
                        </div>

                        <span className="shrink-0 text-[11px] text-text-light">
                          {formatFileSize(item.size)}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.key)}
                          disabled={busy}
                          aria-label={`Remove ${item.name}`}
                          className="w-6 h-6 rounded-md flex items-center justify-center text-text-light hover:text-error hover:bg-error/10 transition-colors disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* ================= Compare panel ================= */}
            <aside className="rounded-2xl border border-border-default bg-bg-light p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-fade flex items-center justify-center">
                  <GitCompare className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-sm font-semibold text-text-primary">
                  Ready to compare
                </h2>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                Your files are uploaded and indexed automatically. As soon as
                that finishes, the comparison starts without leaving this page.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-border-default bg-white px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-text-light">
                    Documents
                  </p>
                  <p className="mt-0.5 text-lg font-semibold text-text-primary">
                    {items.length}
                  </p>
                </div>
                <div className="rounded-xl border border-border-default bg-white px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-text-light">
                    Total size
                  </p>
                  <p className="mt-0.5 text-lg font-semibold text-text-primary">
                    {formatFileSize(totalSize)}
                  </p>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleCompare}
                disabled={items.length < 2 || busy}
                className={`mt-4 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  items.length < 2 || busy
                    ? "bg-disabled-bg text-disabled-text cursor-not-allowed"
                    : "bg-primary hover:bg-primary-dark text-white shadow-brand-sm hover:shadow-brand-md active:scale-[0.99]"
                }`}
              >
                {busy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Comparing documents…
                  </>
                ) : (
                  <>
                    <GitCompare className="w-4 h-4" />
                    Compare Documents
                  </>
                )}
              </button>

              <ComparisonProgress
                key={stage === "comparing" ? "comparing" : "idle"}
                active={stage === "comparing"}
              />

              {items.length < 2 && !busy && (
                <p className="mt-2 text-center text-[11px] text-text-light">
                  Add at least two documents to enable comparison.
                </p>
              )}

              <div className="mt-4 rounded-xl border border-tea-200 bg-tea-50 px-3 py-2.5">
                <p className="text-[11px] leading-relaxed text-text-secondary">
                  <span className="font-semibold text-forest">How it works:</span>{" "}
                  uploads are chunked and embedded, then compared with cosine
                  similarity. Gemini reads the strongest matches and explains
                  what the overlap means.
                </p>
              </div>
            </aside>
          </div>

          <div ref={resultsRef} className="mt-6 scroll-mt-24">
            {result && (
              <SimilarityResults
                result={result}
                documents={items}
                onReset={handleReset}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
