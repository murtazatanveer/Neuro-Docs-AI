import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MOCK_UPLOADED_FILES,
  createMockAssistantMessage,
  createMockFileFromInput,
  createMockUserMessage,
} from "../data/mockData";
import {
  createConversationSlug,
  ensureUniqueSlug,
  findConversationBySlug,
} from "../utils/conversationSlug";

export default function useSmartQA(activeSlug) {
  const [conversations, setConversations] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState(MOCK_UPLOADED_FILES);
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [inputDrafts, setInputDrafts] = useState({});
  const [isThinking, setIsThinking] = useState(false);
  const [isSourcesLoading, setIsSourcesLoading] = useState(false);
  const activeConversation = useMemo(() => {
    if (!activeSlug) {
      return null;
    }

    return findConversationBySlug(conversations, activeSlug);
  }, [conversations, activeSlug]);

  const activeConversationId = activeConversation?.id ?? null;
  const draftKey = activeConversationId ?? "__base__";
  const inputValue = inputDrafts[draftKey] ?? "";

  const setInputValue = useCallback(
    (value) => {
      setInputDrafts((current) => ({
        ...current,
        [draftKey]: value,
      }));
    },
    [draftKey],
  );
  const messages = useMemo(
    () => activeConversation?.messages ?? [],
    [activeConversation],
  );

  const lastAssistantMessageId = useMemo(
    () =>
      [...messages].reverse().find((message) => message.role === "assistant")
        ?.id ?? null,
    [messages],
  );

  const effectiveSelectedMessageId =
    selectedMessageId ?? lastAssistantMessageId;

  const selectedMessage = useMemo(
    () =>
      messages.find((message) => message.id === effectiveSelectedMessageId) ??
      null,
    [messages, effectiveSelectedMessageId],
  );

  const selectedSources = selectedMessage?.sources ?? [];

  useEffect(() => {
    if (!effectiveSelectedMessageId || selectedSources.length === 0) {
      return;
    }

    setIsSourcesLoading(true);
    const timer = window.setTimeout(() => setIsSourcesLoading(false), 700);
    return () => window.clearTimeout(timer);
  }, [effectiveSelectedMessageId, selectedSources.length]);

  const simulateUploadProgress = useCallback((fileId) => {
    let progress = 0;

    const interval = window.setInterval(() => {
      progress += 18;

      setUploadedFiles((current) =>
        current.map((file) =>
          file.id === fileId
            ? {
                ...file,
                progress: Math.min(progress, 100),
                status: progress >= 100 ? "success" : "uploading",
              }
            : file,
        ),
      );

      if (progress >= 100) {
        window.clearInterval(interval);
      }
    }, 180);
  }, []);

  const addUploadedFile = useCallback(
    ({ name, type, size }) => {
      const newFile = createMockFileFromInput({ name, type, size });
      setUploadedFiles((current) => [newFile, ...current]);
      simulateUploadProgress(newFile.id);
      return newFile;
    },
    [simulateUploadProgress],
  );

  const removeUploadedFile = useCallback((fileId) => {
    setUploadedFiles((current) => current.filter((file) => file.id !== fileId));
  }, []);

  const addFilesFromList = useCallback(
    (fileList) => {
      Array.from(fileList).forEach((file) => {
        const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
        const typeMap = {
          pdf: "pdf",
          doc: "docx",
          docx: "docx",
          txt: "txt",
        };
        const type = typeMap[extension] ?? "txt";
        const size =
          file.size >= 1024 * 1024
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
            : `${Math.max(1, Math.round(file.size / 1024))} KB`;

        addUploadedFile({ name: file.name, type, size });
      });
    },
    [addUploadedFile],
  );

  const addUrlSource = useCallback(
    (url, type) => {
      addUploadedFile({
        name: url,
        type,
        size: type === "youtube" ? "YouTube" : "Website",
      });
    },
    [addUploadedFile],
  );

  const createConversation = useCallback(
    (title = "New Conversation") => {
      const id = `conv-${Date.now()}`;
      const slug = ensureUniqueSlug(
        createConversationSlug(title, id),
        conversations,
        id,
      );

      return {
        id,
        slug,
        title,
        date: new Date().toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        updatedAt: "Just now",
        messages: [],
      };
    },
    [conversations],
  );

  const startNewConversation = useCallback(() => {
    const newConversation = createConversation();
    setConversations((current) => [newConversation, ...current]);
    return newConversation;
  }, [createConversation]);

  const deleteConversation = useCallback((conversationId) => {
    setConversations((current) =>
      current.filter((conversation) => conversation.id !== conversationId),
    );

    setInputDrafts((current) => {
      const next = { ...current };
      delete next[conversationId];
      return next;
    });

    setSelectedMessageId(null);
  }, []);

  const sendMessage = useCallback(
    async (content) => {
      const trimmed = content.trim();
      if (!trimmed || isThinking) {
        return null;
      }

      let targetConversationId = activeConversationId;
      let navigationSlug = null;

      if (!targetConversationId) {
        const newConversation = createConversation();
        targetConversationId = newConversation.id;
        navigationSlug = newConversation.slug;

        setConversations((current) => [
          {
            ...newConversation,
            messages: [createMockUserMessage(trimmed)],
            updatedAt: "Just now",
          },
          ...current,
        ]);
      } else {
        setConversations((current) =>
          current.map((conversation) => {
            if (conversation.id !== targetConversationId) {
              return conversation;
            }

            const isFirstMessage = conversation.messages.length === 0;
            const title = isFirstMessage
              ? trimmed.length > 42
                ? `${trimmed.slice(0, 42)}...`
                : trimmed
              : conversation.title;

            const slug = isFirstMessage
              ? ensureUniqueSlug(
                  createConversationSlug(title, conversation.id),
                  current,
                  conversation.id,
                )
              : conversation.slug;

            if (isFirstMessage) {
              navigationSlug = slug;
            }

            return {
              ...conversation,
              title,
              slug,
              updatedAt: "Just now",
              messages: [...conversation.messages, createMockUserMessage(trimmed)],
            };
          }),
        );
      }

      setInputDrafts((current) => ({
        ...current,
        [targetConversationId]: "",
      }));
      setIsThinking(true);

      await new Promise((resolve) => window.setTimeout(resolve, 1400));

      const assistantMessage = createMockAssistantMessage();

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === targetConversationId
            ? {
                ...conversation,
                updatedAt: "Just now",
                messages: [...conversation.messages, assistantMessage],
              }
            : conversation,
        ),
      );

      setSelectedMessageId(assistantMessage.id);
      setIsThinking(false);

      return navigationSlug;
    },
    [activeConversationId, createConversation, isThinking, draftKey],
  );

  return {
    conversations,
    activeConversationId,
    activeConversation,
    messages,
    uploadedFiles,
    selectedMessageId: effectiveSelectedMessageId,
    selectedMessage,
    selectedSources,
    inputValue,
    setInputValue,
    isThinking,
    isSourcesLoading,
    setSelectedMessageId,
    startNewConversation,
    deleteConversation,
    sendMessage,
    addFilesFromList,
    addUrlSource,
    removeUploadedFile,
  };
}
