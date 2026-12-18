import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import ChatSidebar from "./components/ChatSidebar";
import ChatHeader from "./components/ChatHeader";
import ChatInput from "./components/ChatInput";
import MessageBubble, { TypingIndicator } from "./components/MessageBubble";
import { EmptyChatState, ReadyEmptyState } from "./components/EmptyStates";
import {
  DocumentPopup,
  WebsitePopup,
  YouTubePopup,
  ConfirmDeletePopup,
} from "./components/Popups";
import ChatsSkeleton from "../Common/Components/ChatsSkeleton";
import ChatHistorySkeleton from "./components/ChatHistorySkeleton";

import {
  getChats,
  getChatHistory,
  sendPrompt,
  deleteChat,
  getUiMessage,
} from "../Configuration/api";
import { DESKTOP_QUERY, isDesktop } from "./utils/helpers";
import { typewrite } from "./utils/typewriter";

const NAV_PATHS = {
  qa: "/chats",
  compare: "/docs-similarity",
  interview: "/interview",
};

/* ---------- Backend chat → local chat ---------- */
function mapBackendChat(bc) {
  const sourceType = bc.sourceType || "document";
  return {
    id: bc.id,
    title: bc.fileName || "Untitled",
    sourceType,
    messages: [],
    ready: true,
    backend: {
      fileName: bc.fileName,
      fileSize: bc.fileSize,
      totalWords: bc.totalWords,
      totalChunks: bc.totalChunks,
      path: bc.path,
      namespace: bc.namespace,
      sourceType,
      createdAt: bc.createdAt,
      updatedAt: bc.updatedAt,
    },
    sources: [
      {
        type: sourceType,
        label: bc.fileName,
        namespace: bc.namespace,
        storagePath: bc.path,
        fileSizeBytes: bc.fileSize,
        totalWords: bc.totalWords,
        totalChunks: bc.totalChunks,
        documentId: bc.id,
      },
    ],
    historyLoaded: false,
    historyCursor: null,
    historyHasMore: false,
    loadingMoreHistory: false,
  };
}

/* ---------- History turn → two local messages (stable IDs for dedup) ---------- */
function historyTurnToMessages(turn) {
  const msgs = [];
  if (turn.prompt) {
    msgs.push({ id: `${turn.id}-u`, role: "user", text: turn.prompt });
  }
  const answerText = turn.response ?? turn.answer;
  if (answerText) {
    msgs.push({ id: `${turn.id}-a`, role: "assistant", text: answerText });
  }
  return msgs;
}

/* ---------- Typewriter speed — adaptive ---------- */
function getTypeSpeed(textLength) {
  if (textLength <= 100) return 2;
  if (textLength <= 300) return 1;
  if (textLength <= 800) return 1;
  return 1;
}

export default function ChatsPage() {
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [input, setInput] = useState("");
  const [openModal, setOpenModal] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const [activeTab, setActiveTab] = useState("qa");
  const [sidebarOpen, setSidebarOpen] = useState(isDesktop);
  const [replyingId, setReplyingId] = useState(null);

  const [fetchingChats, setFetchingChats] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [chatsNextCursor, setChatsNextCursor] = useState(null);
  const [chatsHasMore, setChatsHasMore] = useState(false);
  const [loadingMoreChats, setLoadingMoreChats] = useState(false);

  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const [sendError, setSendError] = useState("");
  const [statusNotice, setStatusNotice] = useState("");

  /* Delete state — for spinner in the popup */
  const [deleting, setDeleting] = useState(false);

  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const loadingMoreChatsRef = useRef(false);
  const loadingMoreHistoryRef = useRef(false);
  const skipAutoScrollRef = useRef(false);
  const historyReqIdRef = useRef(0);
  const typewriterAbortRef = useRef(null);
  const activeChat = chats.find((c) => c.id === activeId);
  const isReplying = replyingId !== null && replyingId === activeId;

  /* Abort any active typewriter animation on unmount */
  useEffect(
    () => () => {
      typewriterAbortRef.current?.abort();
    },
    [],
  );

  /* =========================================================
     1. Fetch chats on mount (first 5, keep New Chat active by default)
     ========================================================= */
  const loadChats = async (selectNewest = false) => {
    setFetchingChats(true);
    setFetchError("");
    try {
      const response = await getChats({ limit: 5 });
      if (!response?.success) {
        throw new Error(
          getUiMessage(response, "Couldn't load your chats. Please try again."),
        );
      }
      const list = response.data?.chats ?? [];
      const mapped = list.map(mapBackendChat);
      setChats(mapped);
      setChatsNextCursor(response.data?.nextCursor ?? null);
      setChatsHasMore(Boolean(response.data?.hasMore));
      if (selectNewest && mapped.length > 0) setActiveId(mapped[0].id);
      else if (!selectNewest) setActiveId(null);
    } catch (err) {
      setFetchError(err?.message || "Failed to load chats.");
    } finally {
      setFetchingChats(false);
    }
  };

  const loadMoreChats = async () => {
    if (
      loadingMoreChatsRef.current ||
      !chatsHasMore ||
      !chatsNextCursor
    ) {
      return;
    }
    loadingMoreChatsRef.current = true;
    setLoadingMoreChats(true);
    try {
      const response = await getChats({ limit: 5, cursor: chatsNextCursor });
      if (!response?.success) return;
      const list = response.data?.chats ?? [];
      const mapped = list.map(mapBackendChat);
      setChats((prev) => {
        const seen = new Set(prev.map((c) => c.id));
        const unique = mapped.filter((c) => !seen.has(c.id));
        return [...prev, ...unique];
      });
      setChatsNextCursor(response.data?.nextCursor ?? null);
      setChatsHasMore(Boolean(response.data?.hasMore));
    } catch {
      /* keep existing list intact */
    } finally {
      loadingMoreChatsRef.current = false;
      setLoadingMoreChats(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setFetchingChats(true);
      setFetchError("");
      try {
        const response = await getChats({ limit: 5 });
        if (!response?.success) {
          throw new Error(
            getUiMessage(
              response,
              "Couldn't load your chats. Please try again.",
            ),
          );
        }
        if (cancelled) return;
        const list = response.data?.chats ?? [];
        const mapped = list.map(mapBackendChat);
        setChats(mapped);
        setChatsNextCursor(response.data?.nextCursor ?? null);
        setChatsHasMore(Boolean(response.data?.hasMore));
        setActiveId(null);
      } catch (err) {
        if (!cancelled) setFetchError(err?.message || "Failed to load chats.");
      } finally {
        if (!cancelled) setFetchingChats(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* =========================================================
     2. Fetch history when active chat changes (latest 5 turns)
     ========================================================= */
  const loadHistory = async (docId) => {
    const reqId = ++historyReqIdRef.current;
    setLoadingHistory(true);
    setHistoryError("");
    try {
      const response = await getChatHistory(docId, { limit: 5 });
      if (!response?.success) {
        throw new Error(
          getUiMessage(
            response,
            "Couldn't load chat history. Please try again.",
          ),
        );
      }
      if (reqId !== historyReqIdRef.current) return;
      const backendHistory = response.data?.history ?? [];
      const orderedOldestFirst = [...backendHistory].reverse();
      const messages = orderedOldestFirst.flatMap(historyTurnToMessages);

      skipAutoScrollRef.current = false;
      setChats((prev) =>
        prev.map((c) =>
          c.id === docId
            ? {
                ...c,
                messages,
                historyLoaded: true,
                historyCursor: response.data?.nextCursor ?? null,
                historyHasMore: Boolean(response.data?.hasMore),
                loadingMoreHistory: false,
              }
            : c,
        ),
      );
    } catch (err) {
      if (reqId === historyReqIdRef.current) {
        setHistoryError(err?.message || "Failed to load chat history.");
      }
    } finally {
      if (reqId === historyReqIdRef.current) {
        setLoadingHistory(false);
      }
    }
  };

  /* Load next 5 older turns when user scrolls to the top of chat history */
  const loadMoreHistory = async () => {
    if (
      !activeChat ||
      loadingMoreHistoryRef.current ||
      !activeChat.historyHasMore ||
      !activeChat.historyCursor
    ) {
      return;
    }

    const docId = activeChat.id;
    const cursor = activeChat.historyCursor;
    const container = messagesContainerRef.current;
    const prevScrollHeight = container?.scrollHeight ?? 0;
    const prevScrollTop = container?.scrollTop ?? 0;

    loadingMoreHistoryRef.current = true;
    setChats((prev) =>
      prev.map((c) =>
        c.id === docId ? { ...c, loadingMoreHistory: true } : c,
      ),
    );

    try {
      const response = await getChatHistory(docId, { limit: 5, cursor });
      if (!response?.success) return;

      const backendHistory = response.data?.history ?? [];
      const olderMessages = [...backendHistory]
        .reverse()
        .flatMap(historyTurnToMessages);

      skipAutoScrollRef.current = true;
      setChats((prev) =>
        prev.map((c) => {
          if (c.id !== docId) return c;
          const existingIds = new Set(c.messages.map((m) => m.id).filter(Boolean));
          const uniqueOlder = olderMessages.filter(
            (m) => !m.id || !existingIds.has(m.id),
          );
          return {
            ...c,
            messages: [...uniqueOlder, ...c.messages],
            historyCursor: response.data?.nextCursor ?? null,
            historyHasMore: Boolean(response.data?.hasMore),
            loadingMoreHistory: false,
          };
        }),
      );

      requestAnimationFrame(() => {
        const el = messagesContainerRef.current;
        if (!el) return;
        const delta = el.scrollHeight - prevScrollHeight;
        el.scrollTop = prevScrollTop + delta;
      });
    } catch {
      setChats((prev) =>
        prev.map((c) =>
          c.id === docId ? { ...c, loadingMoreHistory: false } : c,
        ),
      );
    } finally {
      loadingMoreHistoryRef.current = false;
    }
  };

  const handleMessagesScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    if (el.scrollTop <= 60) {
      loadMoreHistory();
    }
  };

  useEffect(() => {
    if (!activeChat) return;
    if (!activeChat.id || activeChat.id.startsWith("local-")) return;
    if (activeChat.historyLoaded) return;

    const docId = activeChat.id;
    const reqId = ++historyReqIdRef.current;

    (async () => {
      setLoadingHistory(true);
      setHistoryError("");
      try {
        const response = await getChatHistory(docId, { limit: 5 });
        if (!response?.success) {
          throw new Error(
            getUiMessage(
              response,
              "Couldn't load chat history. Please try again.",
            ),
          );
        }
        if (reqId !== historyReqIdRef.current) return;
        const backendHistory = response.data?.history ?? [];
        const orderedOldestFirst = [...backendHistory].reverse();
        const messages = orderedOldestFirst.flatMap(historyTurnToMessages);

        skipAutoScrollRef.current = false;
        setChats((prev) =>
          prev.map((c) =>
            c.id === docId
              ? {
                  ...c,
                  messages,
                  historyLoaded: true,
                  historyCursor: response.data?.nextCursor ?? null,
                  historyHasMore: Boolean(response.data?.hasMore),
                  loadingMoreHistory: false,
                }
              : c,
          ),
        );
      } catch (err) {
        if (reqId === historyReqIdRef.current) {
          setHistoryError(err?.message || "Failed to load chat history.");
        }
      } finally {
        if (reqId === historyReqIdRef.current) {
          setLoadingHistory(false);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  /* Auto-dismiss success notice */
  useEffect(() => {
    if (!statusNotice) return;
    const timer = setTimeout(() => setStatusNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [statusNotice]);

  /* Auto-scroll to bottom (skipped when prepending older history) */
  useEffect(() => {
    if (skipAutoScrollRef.current) {
      skipAutoScrollRef.current = false;
      return;
    }
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages.length, isReplying, activeChat?.messages]);

  /* Sidebar responsive */
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e) => setSidebarOpen(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /* Escape closes mobile sidebar (or cancels delete if popup is open) */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (pendingDeleteId !== null && !deleting) {
        setPendingDeleteId(null);
        return;
      }
      if (!isDesktop()) setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pendingDeleteId, deleting]);

  const closeSidebarOnMobile = () => {
    if (!isDesktop()) setSidebarOpen(false);
  };

  /* =========================================================
     Chat list actions
     ========================================================= */
  const handleNewChat = () => {
    setActiveId(null);
    setOpenModal(null);
    setSendError("");
    setHistoryError("");
    closeSidebarOnMobile();
  };

  const handleSelectChat = (id) => {
    setActiveId(id);
    setOpenModal(null);
    setSendError("");
    setHistoryError("");
    closeSidebarOnMobile();
  };

  const requestDelete = (id) => {
    if (deleting) return;
    setPendingDeleteId(id);
  };

  /* ---------- Delete — calls the backend ---------- */
  const confirmDelete = async () => {
    const idToDelete = pendingDeleteId;
    if (!idToDelete || deleting) return;

    /* Local-only chat (never saved to backend) — remove from state only */
    if (idToDelete.startsWith("local-")) {
      setChats((prev) => {
        const remaining = prev.filter((c) => c.id !== idToDelete);
        if (idToDelete === activeId) setActiveId(remaining[0]?.id ?? null);
        return remaining;
      });
      setPendingDeleteId(null);
      return;
    }

    setDeleting(true);

    try {
      const response = await deleteChat(idToDelete);

      if (!response?.success) {
        throw new Error(
          getUiMessage(response, "Couldn't delete chat. Please try again."),
        );
      }

      /* Remove from state — sidebar updates instantly */
      if (idToDelete === activeId) {
        typewriterAbortRef.current?.abort();
        setActiveId(null);
      }
      setChats((prev) => prev.filter((c) => c.id !== idToDelete));
      setPendingDeleteId(null);
      setStatusNotice(getUiMessage(response, "Chat deleted."));
    } catch (err) {
      setSendError(err?.message || "Failed to delete chat. Try again.");
      /* Keep the popup open so the user can retry */
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    if (deleting) return;
    setPendingDeleteId(null);
  };

  /* =========================================================
     Sources — reload from backend after any upload/ingest
     ========================================================= */
  const handleAddSource = async (noticeMessage) => {
    setOpenModal(null);
    if (noticeMessage) setStatusNotice(noticeMessage);
    await loadChats(true);
  };

  /* =========================================================
     3. Send prompt
     ========================================================= */
  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeChat?.ready || isReplying) return;

    if (!activeChat.id || activeChat.id.startsWith("local-")) {
      setSendError(
        "This chat has no source yet. Upload a document to start asking.",
      );
      return;
    }

    const sendingId = activeChat.id;
    const promptText = input.trim();
    const assistantMsgId = `assistant-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;

    setSendError("");

    /* ---------- Phase 1: user bubble only ---------- */
    setChats((prev) =>
      prev.map((c) =>
        c.id === sendingId
          ? {
              ...c,
              messages: [...c.messages, { role: "user", text: promptText }],
            }
          : c,
      ),
    );
    setInput("");
    setReplyingId(sendingId);

    try {
      const response = await sendPrompt(sendingId, promptText);

      if (!response?.success) {
        throw new Error(
          getUiMessage(response, "Failed to get a response. Please try again."),
        );
      }

      const fullText = String(response?.data?.answer ?? "");

      if (!fullText) {
        throw new Error("Empty answer from server.");
      }

      /* ---------- Phase 2: append empty assistant bubble ---------- */
      setChats((prev) =>
        prev.map((c) =>
          c.id === sendingId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: assistantMsgId,
                    role: "assistant",
                    text: "",
                    typing: true,
                  },
                ],
              }
            : c,
        ),
      );

      setReplyingId(null);

      /* ---------- Phase 3: typewriter (cancellable) ---------- */
      typewriterAbortRef.current?.abort();
      const abortController = new AbortController();
      typewriterAbortRef.current = abortController;

      const speed = getTypeSpeed(fullText.length);
      await typewrite(
        fullText,
        (partial) => {
          setChats((prev) =>
            prev.map((c) =>
              c.id === sendingId
                ? {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.id === assistantMsgId
                        ? { ...m, text: partial, typing: true }
                        : m,
                    ),
                  }
                : c,
            ),
          );
        },
        speed,
        0,
        abortController.signal,
      );

      /* ---------- Cursor off ---------- */
      setChats((prev) =>
        prev.map((c) =>
          c.id === sendingId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId ? { ...m, typing: false } : m,
                ),
              }
            : c,
        ),
      );
    } catch (err) {
      setSendError(err?.message || "Failed to get a response. Try again.");
      setReplyingId(null);
      setChats((prev) =>
        prev.map((c) =>
          c.id === sendingId
            ? {
                ...c,
                messages: c.messages.filter((m) => m.id !== assistantMsgId),
              }
            : c,
        ),
      );
    }
  };

  const handlePickPrompt = (text) => {
    setInput(text);
    inputRef.current?.focus();
  };

  const handleChangeMode = (id) => {
    setActiveTab(id);
    if (id !== "qa" && NAV_PATHS[id]) navigate(NAV_PATHS[id]);
  };

  /* =========================================================
     Render
     ========================================================= */

  if (fetchingChats && chats.length === 0) {
    return <ChatsSkeleton />;
  }

  if (fetchError && chats.length === 0) {
    return (
      <div className="h-dvh w-full flex items-center justify-center bg-bg p-6 font-mono">
        <div className="max-w-md w-full rounded-xl bg-card border border-border-default shadow-card p-8 text-center">
          <h2 className="text-base font-bold leading-normal text-text-primary">
            Couldn&apos;t load your chats
          </h2>
          <p className="mt-2 text-sm font-normal leading-normal text-text-secondary">
            {fetchError}
          </p>
          <button
            type="button"
            onClick={() => loadChats(false)}
            className="mt-6 inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dark active:scale-[0.98] text-white text-sm font-medium leading-none transition-[background-color,transform] duration-150 cursor-pointer"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh w-full flex bg-bg overflow-hidden font-mono">
      <ChatSidebar
        chats={chats}
        activeId={activeId}
        open={sidebarOpen}
        hasMore={chatsHasMore}
        loadingMore={loadingMoreChats}
        onLoadMore={loadMoreChats}
        onDownloadError={setSendError}
        onNewChat={handleNewChat}
        onSelect={handleSelectChat}
        onDelete={requestDelete}
      />

      <div
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
        className={`lg:hidden fixed inset-0 z-40 bg-overlay transition-opacity duration-300 ${
          sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      <main className="flex-1 flex flex-col bg-bg min-w-0 min-h-0">
        <ChatHeader
          chat={activeChat}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          onNewChat={handleNewChat}
          activeTab={activeTab}
          onChangeTab={handleChangeMode}
        />

        <div
          ref={messagesContainerRef}
          onScroll={handleMessagesScroll}
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden"
        >
          {loadingHistory && !activeChat?.messages.length ? (
            <ChatHistorySkeleton />
          ) : historyError ? (
            <div className="h-full flex items-center justify-center px-6">
              <div className="max-w-md w-full rounded-xl bg-card border border-border-default shadow-card p-8 text-center">
                <h2 className="text-base font-bold leading-normal text-text-primary">
                  Couldn&apos;t load chat history
                </h2>
                <p className="mt-2 text-sm font-normal leading-normal text-text-secondary">
                  {historyError}
                </p>
                <button
                  type="button"
                  onClick={() => loadHistory(activeChat?.id)}
                  className="mt-6 inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dark active:scale-[0.98] text-white text-sm font-medium leading-none transition-[background-color,transform] duration-150 cursor-pointer"
                >
                  Try again
                </button>
              </div>
            </div>
          ) : !activeChat || !activeChat.ready ? (
            <EmptyChatState onPickSource={(kind) => setOpenModal(kind)} />
          ) : activeChat.messages.length === 0 ? (
            <ReadyEmptyState onPickPrompt={handlePickPrompt} />
          ) : (
            <div className="max-w-3xl mx-auto px-3 sm:px-6 py-6 space-y-6">
              {activeChat.loadingMoreHistory && (
                <div
                  role="status"
                  aria-label="Loading older messages"
                  className="space-y-4 animate-pulse"
                >
                  <div className="flex justify-end">
                    <div className="h-9 w-44 rounded-xl bg-bg-gray" />
                  </div>
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-lg bg-bg-gray shrink-0" />
                    <div className="flex-1 max-w-md space-y-2 py-1">
                      <div className="h-3 w-full rounded bg-bg-gray" />
                      <div className="h-3 w-2/3 rounded bg-bg-gray" />
                    </div>
                  </div>
                </div>
              )}

              {activeChat.messages.map((m, i) => (
                <MessageBubble
                  key={m.id ?? i}
                  role={m.role}
                  text={m.text}
                  typing={m.typing}
                />
              ))}
              {isReplying && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {statusNotice && (
          <div className="shrink-0 mx-4 sm:mx-6 mb-2" aria-live="polite">
            <div className="max-w-3xl mx-auto px-4 py-2 rounded-xl bg-primary-fade text-brand text-xs font-medium">
              {statusNotice}
            </div>
          </div>
        )}

        {sendError && (
          <div className="shrink-0 mx-4 sm:mx-6 mb-2" role="alert" aria-live="polite">
            <div className="max-w-3xl mx-auto rounded-xl border border-[#ef4444]/60 bg-[#991b1b] shadow-card px-4 py-3 text-xs font-medium leading-normal text-white">
              {sendError}
            </div>
          </div>
        )}

        {activeChat?.ready && (
          <ChatInput
            value={input}
            onChange={setInput}
            onSubmit={handleSend}
            ready={!!activeChat?.ready}
            loading={isReplying}
            inputRef={inputRef}
          />
        )}
      </main>

      {openModal === "document" && (
        <DocumentPopup
          onClose={() => setOpenModal(null)}
          onAdd={handleAddSource}
        />
      )}
      {openModal === "website" && (
        <WebsitePopup
          onClose={() => setOpenModal(null)}
          onAdd={handleAddSource}
        />
      )}
      {openModal === "youtube" && (
        <YouTubePopup
          onClose={() => setOpenModal(null)}
          onAdd={handleAddSource}
        />
      )}

      {pendingDeleteId !== null && (
        <ConfirmDeletePopup
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
          loading={deleting}
        />
      )}
    </div>
  );
}
