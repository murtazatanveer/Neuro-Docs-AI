import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";

import ChatSidebar from "./components/ChatSidebar";
import ChatHeader from "./components/ChatHeader";
import SourceBar from "./components/SourceBar";
import ChatInput from "./components/ChatInput";
import MessageBubble, { TypingIndicator } from "./components/MessageBubble";
import {
  NoChatState,
  EmptyChatState,
  ReadyEmptyState,
} from "./components/EmptyStates";
import {
  DocumentPopup,
  WebsitePopup,
  YouTubePopup,
  ConfirmDeletePopup,
} from "./components/Popups";
import ChatsSkeleton from "../Common/ChatsSkeleton";
import ChatHistorySkeleton from "./components/ChatHistorySkeleton";

import {
  getChats,
  getChatHistory,
  sendPrompt,
  deleteChat,
  getUiMessage,
} from "../Config/api";
import { DESKTOP_QUERY, isDesktop } from "./utils/helpers";
import { typewrite } from "./utils/typewriter";

const NAV_PATHS = {
  qa: "/chats",
  compare: "/compare",
  interview: "/interview",
};

/* ---------- Backend chat → local chat ---------- */
function mapBackendChat(bc) {
  return {
    id: bc.id,
    title: bc.fileName || "Untitled",
    messages: [],
    ready: true,
    backend: {
      fileName: bc.fileName,
      fileSize: bc.fileSize,
      totalWords: bc.totalWords,
      totalChunks: bc.totalChunks,
      path: bc.path,
      namespace: bc.namespace,
      createdAt: bc.createdAt,
      updatedAt: bc.updatedAt,
    },
    sources: [
      {
        type: "pdf",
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
  };
}

/* ---------- History turn → two local messages ---------- */
function historyTurnToMessages(turn) {
  const msgs = [];
  if (turn.prompt) msgs.push({ role: "user", text: turn.prompt });
  const answerText = turn.response ?? turn.answer;
  if (answerText) msgs.push({ role: "assistant", text: answerText });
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

  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const [sendError, setSendError] = useState("");
  const [statusNotice, setStatusNotice] = useState("");

  /* Delete state — for spinner in the popup */
  const [deleting, setDeleting] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const activeChat = chats.find((c) => c.id === activeId);
  const isReplying = replyingId !== null && replyingId === activeId;

  /* =========================================================
     1. Fetch chats on mount
     ========================================================= */
  const loadChats = async () => {
    setFetchingChats(true);
    setFetchError("");
    try {
      const response = await getChats();
      if (!response?.success) {
        throw new Error(
          getUiMessage(response, "Couldn't load your chats. Please try again."),
        );
      }
      const list = response.data?.chats ?? [];
      const mapped = list.map(mapBackendChat);
      setChats(mapped); // order preserved as-is (backend sorts by updatedAt)
      if (mapped.length > 0) setActiveId(mapped[0].id);
      else setActiveId(null);
    } catch (err) {
      setFetchError(err?.message || "Failed to load chats.");
    } finally {
      setFetchingChats(false);
    }
  };

  useEffect(() => {
    loadChats();
  }, []);

  /* =========================================================
     2. Fetch history when active chat changes
     ========================================================= */
  const loadHistory = async (docId) => {
    setLoadingHistory(true);
    setHistoryError("");
    try {
      const response = await getChatHistory(docId);
      if (!response?.success) {
        throw new Error(
          getUiMessage(
            response,
            "Couldn't load chat history. Please try again.",
          ),
        );
      }
      const backendHistory = response.data?.history ?? [];
      const orderedOldestFirst = [...backendHistory].reverse();
      const messages = orderedOldestFirst.flatMap(historyTurnToMessages);

      setChats((prev) =>
        prev.map((c) =>
          c.id === docId ? { ...c, messages, historyLoaded: true } : c,
        ),
      );
    } catch (err) {
      setHistoryError(err?.message || "Failed to load chat history.");
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (!activeChat) return;
    if (!activeChat.id || activeChat.id.startsWith("local-")) return;
    if (activeChat.historyLoaded) return;
    loadHistory(activeChat.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  /* Auto-dismiss success notice */
  useEffect(() => {
    if (!statusNotice) return;
    const timer = setTimeout(() => setStatusNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [statusNotice]);

  /* Auto-scroll */
  useEffect(() => {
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
    const newId = `local-${Date.now()}`;
    setChats((prev) => [
      {
        id: newId,
        title: "New chat",
        messages: [],
        sources: [],
        ready: false,
        backend: null,
        historyLoaded: true,
      },
      ...prev,
    ]);
    setActiveId(newId);
    closeSidebarOnMobile();
  };

  const handleSelectChat = (id) => {
    setActiveId(id);
    setOpenModal(null);
    setSendError("");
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
      setChats((prev) => {
        const remaining = prev.filter((c) => c.id !== idToDelete);
        if (idToDelete === activeId) setActiveId(remaining[0]?.id ?? null);
        return remaining;
      });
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
    await loadChats();
  };

  const handleRemoveSource = (index) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== activeId) return c;
        const sources = c.sources.filter((_, i) => i !== index);
        return { ...c, sources, ready: sources.length > 0 };
      }),
    );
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

      /* ---------- Phase 3: typewriter ---------- */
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
      <div className="h-dvh w-full flex items-center justify-center bg-bg p-6">
        <div className="max-w-md text-center">
          <div className="w-14 h-14 rounded-2xl bg-error/10 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-error" />
          </div>
          <h2 className="text-lg font-semibold text-text-primary">
            Couldn't load your chats
          </h2>
          <p className="mt-1.5 text-sm text-text-secondary">{fetchError}</p>
          <button
            onClick={loadChats}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh w-full flex bg-bg overflow-hidden">
      <ChatSidebar
        chats={chats}
        activeId={activeId}
        open={sidebarOpen}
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

        {activeChat?.sources.length > 0 && (
          <SourceBar
            sources={activeChat.sources}
            onRemove={handleRemoveSource}
          />
        )}

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
          {loadingHistory && !activeChat?.messages.length ? (
            <ChatHistorySkeleton />
          ) : historyError ? (
            <div className="h-full flex items-center justify-center px-6">
              <div className="max-w-md text-center">
                <div className="w-14 h-14 rounded-2xl bg-error/10 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-6 h-6 text-error" />
                </div>
                <h2 className="text-base font-semibold text-text-primary">
                  Couldn't load chat history
                </h2>
                <p className="mt-1.5 text-sm text-text-secondary">
                  {historyError}
                </p>
                <button
                  onClick={() => loadHistory(activeChat?.id)}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try again
                </button>
              </div>
            </div>
          ) : !activeChat ? (
            <NoChatState onNewChat={handleNewChat} />
          ) : !activeChat.ready ? (
            <EmptyChatState onPickSource={(kind) => setOpenModal(kind)} />
          ) : activeChat.messages.length === 0 ? (
            <ReadyEmptyState onPickPrompt={handlePickPrompt} />
          ) : (
            <div className="max-w-3xl mx-auto px-3 sm:px-6 py-6 space-y-6">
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
          <div className="shrink-0 mx-3 sm:mx-6 mb-2">
            <div className="max-w-3xl mx-auto flex items-start gap-2 px-3 py-2 rounded-lg bg-primary-fade border border-primary/25 text-primary text-xs">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{statusNotice}</span>
            </div>
          </div>
        )}

        {sendError && (
          <div className="shrink-0 mx-3 sm:mx-6 mb-2">
            <div className="max-w-3xl mx-auto flex items-start gap-2 px-3 py-2 rounded-lg bg-error/10 border border-error/30 text-error text-xs">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{sendError}</span>
            </div>
          </div>
        )}

        <ChatInput
          value={input}
          onChange={setInput}
          onSubmit={handleSend}
          ready={!!activeChat?.ready}
          loading={isReplying}
          inputRef={inputRef}
        />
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
