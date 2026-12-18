import { useEffect, useRef, useState } from "react";

import ComparisonProgress from "./components/ComparisonProgress";
import SimilarityResults from "./components/SimilarityResults";
import TextType from "../Common/Components/TextType/TextType";
import BrandMark from "../Common/Components/BrandMark";
import SourceIcon from "../Common/Components/SourceIcon";
import AccountMenu from "../Common/Components/AccountMenu";
import FloatingNavButton from "../Common/Components/FloatingNavButton";
import UploadDropzone from "../Common/Components/UploadDropzone";
import {
  fileIdentity,
  formatFileSize,
  validateDocumentFile,
} from "../Common/Utils/documentUpload";
import { compareDocuments, getUiMessage } from "../Configuration/api";

const MAX_DOCUMENTS = 5;
const MAX_TOTAL_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB combined

const INTRO_TEXT =
  "Add 2 to 5 documents below. Each file is compared section by section to highlight meaningful overlap rather than surface-level similarities.";

function statusLabel(item) {
  if (item.status === "done") return "Compared";
  if (item.status === "error") return item.error || "Comparison failed";
  return "Ready to compare";
}

export default function SimilarityPage() {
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
      setError(
        "The selected files are too large together. Keep total size under 25 MB.",
      );
      return;
    }

    setError("");
    setResult(null);
    setStage("comparing");

    try {
      const response = await compareDocuments(items.map((item) => item.file));

      if (!response?.success) {
        throw new Error(
          getUiMessage(
            response,
            "Couldn't compare the selected documents. Please try again.",
          ),
        );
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
     Render (no top bar — floating top-right account icon)
     ========================================================= */
  return (
    <div className="min-h-dvh w-full bg-bg flex flex-col font-mono">
      <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-40 flex items-center gap-3">
        <FloatingNavButton activeTab="compare" />
        <AccountMenu />
      </div>

      <main className="flex-1 min-h-0">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-8 py-8 sm:py-10">
          {/* ================= Logo first + Extra Large App Name + Typewriter Intro Card ================= */}
          <div className="flex flex-col items-center text-center animate-fade-up">
            <BrandMark
              stacked
              logoFirst
              logoSize={96}
              textClassName="text-4xl sm:text-5xl"
              className="justify-center"
            />

            <div className="mt-6 w-full max-w-2xl rounded-xl border border-border-default bg-card shadow-card px-6 py-5 text-left">
              <TextType
                text={INTRO_TEXT}
                as="p"
                loop={false}
                typingSpeed={24}
                showCursor
                cursorStyle="bar"
                className="text-sm font-normal leading-normal text-text-secondary min-h-[3rem]"
              />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-start">
            {/* ================= Upload area ================= */}
            <section className="rounded-xl border border-border-default bg-card shadow-card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold leading-normal text-text-primary">
                    Upload documents
                  </h2>
                  <p className="mt-1 text-sm font-normal text-text-secondary leading-normal">
                    Drag and drop files or click to browse (max 5 files, 25 MB
                    total)
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-primary-fade px-2.5 py-1 text-xs font-medium leading-none text-brand tabular-nums">
                  {items.length} file{items.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-4">
                <UploadDropzone
                  onFiles={handleAddFiles}
                  disabled={busy}
                  multiple
                  title="Drop your documents here"
                  hint="Supports PDF, DOCX, TXT, or MD — up to 12 MB per file"
                  icon={
                    <SourceIcon
                      type="document"
                      size={40}
                      className="w-10 h-10 rounded-lg mx-auto mb-3"
                    />
                  }
                />
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold leading-normal text-text-light">
                    Files added
                  </p>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAll}
                      disabled={busy}
                      className="text-xs font-medium leading-none text-text-secondary hover:text-error transition-colors duration-150 disabled:opacity-50 cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="mt-2 rounded-xl border border-dashed border-border-default bg-bg px-4 py-8 text-center">
                    <SourceIcon
                      type="document"
                      size={32}
                      className="w-8 h-8 rounded-lg mx-auto"
                    />
                    <p className="mt-3 text-xs font-normal text-text-secondary leading-normal">
                      No files added yet. Upload at least 2 documents to start
                      comparing.
                    </p>
                  </div>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {items.map((item) => (
                      <li
                        key={item.key}
                        className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${
                          item.status === "error"
                            ? "border-error/30 bg-error-bg"
                            : item.status === "done"
                              ? "border-primary/25 bg-primary-fade"
                              : "border-border-default bg-bg"
                        }`}
                      >
                        <SourceIcon
                          type="document"
                          size={28}
                          className="w-7 h-7 rounded-lg"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium leading-normal text-text-primary">
                            {item.name}
                          </p>
                          <p
                            className={`truncate text-xs font-normal leading-normal ${
                              item.status === "error"
                                ? "text-error"
                                : item.status === "done"
                                  ? "text-brand"
                                  : "text-text-secondary"
                            }`}
                          >
                            {statusLabel(item)}
                          </p>
                        </div>

                        <span className="shrink-0 text-xs font-normal text-text-light tabular-nums">
                          {formatFileSize(item.size)}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.key)}
                          disabled={busy}
                          aria-label={`Remove ${item.name}`}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium leading-none text-text-light hover:text-error hover:bg-error-bg active:scale-[0.97] transition-[background-color,color,transform] duration-150 disabled:opacity-50 cursor-pointer"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* ================= Compare panel ================= */}
            <aside className="rounded-xl border border-border-default bg-card shadow-card p-5 sm:p-6">
              <h2 className="text-base font-bold leading-normal text-text-primary">
                Ready to compare
              </h2>

              <p className="mt-2 text-xs font-normal leading-normal text-text-secondary">
                Your documents are compared together, section by section.
                Results stay available only during this session and aren&apos;t
                saved afterward.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border-default bg-bg px-4 py-3">
                  <p className="text-xs font-normal text-text-light">
                    Documents
                  </p>
                  <p className="mt-1 text-lg font-bold text-text-primary tabular-nums">
                    {items.length} / {MAX_DOCUMENTS}
                  </p>
                </div>
                <div className="rounded-xl border border-border-default bg-bg px-4 py-3">
                  <p className="text-xs font-normal text-text-light">
                    Total size
                  </p>
                  <p className="mt-1 text-lg font-bold text-text-primary tabular-nums">
                    {formatFileSize(totalSize)}
                  </p>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="mt-4 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
                >
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleCompare}
                disabled={items.length < 2 || busy}
                className={`mt-5 w-full inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-medium leading-none transition-[background-color,transform] duration-150 ${
                  items.length < 2 || busy
                    ? "bg-disabled-bg text-disabled-text cursor-not-allowed"
                    : "bg-primary hover:bg-primary-dark text-white active:scale-[0.97] cursor-pointer"
                }`}
              >
                {busy ? "Comparing documents…" : "Compare documents"}
              </button>

              <ComparisonProgress
                key={stage === "comparing" ? "comparing" : "idle"}
                active={stage === "comparing"}
              />

              {items.length < 2 && !busy && (
                <p className="mt-3 text-center text-xs font-normal text-text-light">
                  Add at least two documents to enable comparison
                </p>
              )}

              {/* Light green How it works card */}
              <div className="mt-5 rounded-xl bg-primary-fade border border-primary/25 px-4 py-3">
                <p className="text-xs font-normal leading-normal text-brand">
                  <span className="font-bold">How it works:</span> Sections are
                  compared by semantic meaning, then summarized in plain
                  language to separate shared ideas from shared formatting.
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
