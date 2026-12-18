import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import BrandMark from "../../Common/Components/BrandMark";
import SourceIcon from "../../Common/Components/SourceIcon";
import { downloadDocument } from "../../Configuration/api";

export default function ChatSidebar({
  chats,
  activeId,
  open,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  onDownloadError,
  onNewChat,
  onSelect,
  onDelete,
}) {
  const [downloadingId, setDownloadingId] = useState(null);
  const scrollContainerRef = useRef(null);
  const sentinelRef = useRef(null);

  useEffect(() => {
    if (!hasMore || loadingMore || !onLoadMore) return;
    const root = scrollContainerRef.current;
    const target = sentinelRef.current;
    if (!root || !target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { root, rootMargin: "80px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, onLoadMore, chats.length]);

  const handleDownload = async (chat) => {
    const docId = chat.id;
    if (!docId || downloadingId) return;
    setDownloadingId(docId);

    try {
      const { blob, fileName } = await downloadDocument(docId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName || chat.title || "document";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      onDownloadError?.(
        err?.message || "Couldn't download this source. Please try again.",
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <aside
      aria-label="Chat history"
      className={`fixed inset-y-0 left-0 z-50 overflow-hidden bg-sidebar
        transition-[transform,width,visibility] duration-200 ease-out
        lg:static lg:z-auto lg:translate-x-0 ${
          open
            ? "translate-x-0 visible lg:w-72 shadow-modal lg:shadow-none"
            : "-translate-x-full invisible lg:w-0"
        }`}
    >
      <div className="w-72 max-w-[85vw] lg:max-w-none h-full flex flex-col border-r border-border-default overscroll-contain">
        {/* Top-left app name (cursive, yellow AI) + square logo */}
        <div className="px-4 pt-6 pb-6 flex items-center justify-center">
          <BrandMark textClassName="text-2xl" logoSize={28} darkVariant="card" />
        </div>

        {/* Primary filled pill CTA */}
        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={onNewChat}
            className="w-full flex items-center justify-center px-4 py-2.5 rounded-full bg-primary hover:bg-primary-dark active:scale-[0.98] text-white text-sm font-medium leading-none transition-[background-color,transform] duration-150 cursor-pointer"
          >
            New Chat
          </button>
        </div>

        {/* Chats list — no divider line above Recent conversations */}
        <div
          ref={scrollContainerRef}
          className="flex-1 min-h-0 overflow-y-auto"
        >
          {chats.length === 0 ? (
            <EmptyChatList />
          ) : (
            <>
              <div className="px-4 pt-6 pb-2 text-xs font-bold leading-normal text-text-light">
                Recent conversations
              </div>
              <div className="px-3 pb-4 space-y-2">
                {chats.map((c) => (
                  <ChatItem
                    key={c.id}
                    chat={c}
                    active={c.id === activeId}
                    downloading={downloadingId === c.id}
                    onSelect={() => onSelect(c.id)}
                    onDownload={() => handleDownload(c)}
                    onDelete={() => onDelete(c.id)}
                  />
                ))}

                {loadingMore && <SidebarPageSkeleton />}

                {hasMore && !loadingMore && (
                  <div ref={sentinelRef} className="h-4" aria-hidden="true" />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}

function ChatItem({
  chat,
  active,
  downloading,
  onSelect,
  onDownload,
  onDelete,
}) {
  return (
    <div
      className={`group relative rounded-xl border transition-colors duration-150 ${
        active
          ? "bg-card border-primary/30 shadow-card"
          : "bg-transparent border-transparent hover:bg-sidebar-hover"
      }`}
    >
      <span
        className={`absolute left-0 top-3 w-1 h-6 rounded-r-full bg-brand origin-center transition-[transform,opacity] duration-150 ${
          active ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0"
        }`}
        aria-hidden="true"
      />

      {/* Top row: source-type image + chat title + delete icon */}
      <div className="flex items-center gap-2 pl-3 pr-2 pt-2.5 pb-1.5">
        <button
          type="button"
          onClick={onSelect}
          aria-current={active ? "true" : undefined}
          className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
        >
          <SourceIcon
            type={chat.sourceType}
            size={28}
            className="w-7 h-7 rounded-lg"
          />
          <span
            className={`block text-sm leading-normal truncate ${
              active
                ? "font-medium text-brand"
                : "font-normal text-text-primary"
            }`}
          >
            {chat.title}
          </span>
        </button>

        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete chat: ${chat.title}`}
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-text-light hover:text-error hover:bg-error-bg active:scale-[0.98] transition-[background-color,color,opacity,transform] duration-150 cursor-pointer ${
            active
              ? "opacity-100"
              : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100"
          }`}
        >
          <Trash2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      {/* Bottom row: inline source download card */}
      <div className="px-3 pb-2.5 pt-0.5">
        <button
          type="button"
          onClick={onDownload}
          disabled={downloading}
          aria-label={`Download ${chat.title}`}
          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-bg-light border border-border-default text-xs font-normal leading-none text-text-secondary hover:border-primary hover:text-brand transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <span className="truncate">{chat.title}</span>
          <span className="shrink-0 font-medium text-brand">
            {downloading ? "Downloading…" : "Download"}
          </span>
        </button>
      </div>
    </div>
  );
}

function EmptyChatList() {
  return (
    <div className="h-full flex flex-col items-center justify-center px-4 text-center animate-fade-up">
      <h3 className="text-sm font-bold leading-normal text-text-primary">
        No conversations yet
      </h3>
      <p className="mt-1 text-xs font-normal text-text-secondary leading-normal">
        Attach a document, webpage, or YouTube video to get started
      </p>
    </div>
  );
}

function SidebarPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading more chats"
      className="space-y-2 pt-1"
    >
      {[1, 2].map((n) => (
        <div
          key={n}
          className="rounded-xl border border-border-default bg-card p-3 space-y-2 animate-pulse"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-bg-gray shrink-0" />
            <div className="h-3.5 w-3/4 rounded bg-bg-gray" />
          </div>
          <div className="h-6 w-full rounded-lg bg-bg-gray" />
        </div>
      ))}
    </div>
  );
}
