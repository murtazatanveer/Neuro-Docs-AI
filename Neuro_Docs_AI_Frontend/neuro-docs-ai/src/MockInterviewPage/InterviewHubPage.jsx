import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import BrandMark from "../Common/Components/BrandMark";
import AccountMenu from "../Common/Components/AccountMenu";
import FloatingNavButton from "../Common/Components/FloatingNavButton";
import InterviewDetailsPopup from "./components/InterviewDetailsPopup";
import {
  DIFFICULTY_STYLES,
  formatScore,
  prettyDifficulty,
} from "./utils/format";
import {
  getMockInterviews,
  getMockInterviewById,
  getUiMessage,
} from "../Configuration/api";

export default function InterviewHubPage() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [openingId, setOpeningId] = useState("");
  const [openError, setOpenError] = useState("");
  const [selectedInterview, setSelectedInterview] = useState(null);

  const loadingMoreRef = useRef(false);
  const sentinelRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await getMockInterviews({ limit: 5 });
        if (!response?.success) {
          throw new Error(
            getUiMessage(
              response,
              "Couldn't load your mock interviews. Please try again.",
            ),
          );
        }
        if (!cancelled) {
          setInterviews(
            Array.isArray(response.data?.interviews)
              ? response.data.interviews
              : [],
          );
          setNextCursor(response.data?.nextCursor ?? null);
          setHasMore(Boolean(response.data?.hasMore));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.message ||
              "Couldn't load your mock interviews. Please try again.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !hasMore || !nextCursor) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);

    try {
      const response = await getMockInterviews({
        limit: 5,
        cursor: nextCursor,
      });
      if (!response?.success) return;
      const incoming = Array.isArray(response.data?.interviews)
        ? response.data.interviews
        : [];
      setInterviews((prev) => {
        const seen = new Set(prev.map((item) => item.docId));
        const unique = incoming.filter((item) => !seen.has(item.docId));
        return [...prev, ...unique];
      });
      setNextCursor(response.data?.nextCursor ?? null);
      setHasMore(Boolean(response.data?.hasMore));
    } catch {
      /* keep existing interviews intact */
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [hasMore, nextCursor]);

  useEffect(() => {
    if (!hasMore || loadingMore || loading) return;
    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "120px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, loadMore, interviews.length]);

  const handleOpenInterview = async (item) => {
    if (!item?.docId || openingId) return;

    setOpeningId(item.docId);
    setOpenError("");
    try {
      const response = await getMockInterviewById(item.docId);
      if (!response?.success || !response.data?.interview) {
        throw new Error(
          getUiMessage(
            response,
            "Couldn't load this interview session. Please try again.",
          ),
        );
      }

      const fullInterview = response.data.interview;
      if (fullInterview.status === "completed") {
        setSelectedInterview(fullInterview);
      } else {
        navigate("/interview/setup-interview", {
          state: { resumeInterview: fullInterview },
        });
      }
    } catch (err) {
      setOpenError(
        err?.message ||
          "Couldn't open this interview session. Please try again.",
      );
    } finally {
      setOpeningId("");
    }
  };

  return (
    <div className="min-h-dvh w-full bg-bg flex flex-col font-mono">
      {/* Top-right floating major-screen nav + account icon (no top bar) */}
      <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-40 flex items-center gap-3">
        <FloatingNavButton activeTab="interview" />
        <AccountMenu />
      </div>

      <main className="flex-1 min-h-0">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-8 py-12 sm:py-16">
          {/* App logo first + app name (reused from Document Similarity) */}
          <div className="flex flex-col items-center text-center animate-fade-up">
            <BrandMark
              stacked
              logoFirst
              logoSize={96}
              textClassName="text-4xl sm:text-5xl"
              className="justify-center"
            />
            <p className="mt-4 text-sm font-normal leading-normal text-text-secondary max-w-xl">
              Review completed mock interviews, resume sessions in progress, or
              start a new interview from your document
            </p>

            {/* Primary CTA above past interviews list */}
            <button
              type="button"
              onClick={() => navigate("/interview/setup-interview")}
              className="mt-6 px-6 py-3 rounded-full bg-primary hover:bg-primary-dark active:scale-[0.97] text-white text-sm font-medium leading-none transition-[background-color,transform] duration-150 cursor-pointer"
            >
              Set up your mock interview
            </button>
          </div>

          {/* Past mock interviews list */}
          <section className="mt-10">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-base font-bold leading-normal text-brand">
                Past mock interviews
              </h1>
              {!loading && (
                <span className="text-xs font-medium text-text-light tabular-nums">
                  {interviews.length} session{interviews.length === 1 ? "" : "s"}
                </span>
              )}
            </div>

            {openError && (
              <div
                role="alert"
                aria-live="polite"
                className="mt-4 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
              >
                {openError}
              </div>
            )}

            {loading ? (
              <div className="mt-4 space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-20 rounded border border-border-default bg-card p-4 animate-pulse"
                  />
                ))}
              </div>
            ) : error ? (
              <div
                role="alert"
                aria-live="polite"
                className="mt-4 rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white"
              >
                {error}
              </div>
            ) : interviews.length === 0 ? (
              <div className="mt-4 rounded border border-dashed border-border-default bg-card p-8 text-center">
                <p className="text-sm font-bold text-text-primary">
                  No mock interviews yet
                </p>
                <p className="mt-1 text-xs font-normal text-text-secondary">
                  Select &ldquo;Set up your mock interview&rdquo; above to begin
                  your first session
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {interviews.map((item) => {
                  const isCompleted = item.status === "completed";
                  const isOpening = openingId === item.docId;
                  return (
                    <li key={item.docId}>
                      <button
                        type="button"
                        onClick={() => handleOpenInterview(item)}
                        disabled={Boolean(openingId)}
                        className="w-full rounded border border-border-default bg-card hover:border-primary p-4 text-left active:scale-[0.99] transition-[border-color,background-color,transform] duration-150 disabled:opacity-60 cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold leading-normal text-text-primary truncate">
                              {item.fileName || "Untitled document"}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`px-2 py-0.5 rounded border font-medium leading-none ${
                                  DIFFICULTY_STYLES[item.difficulty] ||
                                  DIFFICULTY_STYLES.medium
                                }`}
                              >
                                {prettyDifficulty(item.difficulty) || "Medium"}
                              </span>
                              <span className="text-text-secondary tabular-nums">
                                {item.totalQuestions || 0} questions
                              </span>
                              <span aria-hidden="true" className="text-text-light">
                                ·
                              </span>
                              <span className="text-text-secondary tabular-nums">
                                Score {formatScore(item.overallScore)}/10
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-3 py-1 rounded border text-xs font-medium leading-none ${
                                isCompleted
                                  ? "bg-[#14532d] border-[#22c55e]/50 text-white"
                                  : "bg-gold-surface border-gold/50 text-rewards-text"
                              }`}
                            >
                              {isOpening
                                ? "Loading…"
                                : isCompleted
                                  ? "Completed"
                                  : "Resume"}
                            </span>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}

                {loadingMore && (
                  <li
                    role="status"
                    aria-label="Loading more mock interviews"
                    className="space-y-3"
                  >
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="rounded border border-border-default bg-card p-4 space-y-2.5 animate-pulse"
                      >
                        <div className="h-4 w-2/3 rounded bg-bg-gray" />
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-16 rounded bg-bg-gray" />
                          <div className="h-4 w-24 rounded bg-bg-gray" />
                        </div>
                      </div>
                    ))}
                  </li>
                )}

                {hasMore && !loadingMore && (
                  <li ref={sentinelRef} className="h-4" aria-hidden="true" />
                )}
              </ul>
            )}
          </section>
        </div>
      </main>

      {selectedInterview && (
        <InterviewDetailsPopup
          interview={selectedInterview}
          onClose={() => setSelectedInterview(null)}
        />
      )}
    </div>
  );
}
