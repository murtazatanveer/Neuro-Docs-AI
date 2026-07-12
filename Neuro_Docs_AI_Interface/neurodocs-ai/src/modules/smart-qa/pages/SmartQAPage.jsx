import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ModuleNavBar from "../components/ModuleNavBar";
import SmartQAWorkspace from "../components/SmartQAWorkspace";
import ConversationSidebar from "../components/history/ConversationSidebar";
import SourcesPanel from "../components/sources/SourcesPanel";
import useSmartQA from "../hooks/useSmartQA";
import { findConversationBySlug } from "../utils/conversationSlug";

export default function SmartQAPage() {
  const { chatTopic } = useParams();
  const navigate = useNavigate();
  const isBaseRoute = !chatTopic;

  const {
    conversations,
    activeConversation,
    messages,
    uploadedFiles,
    selectedMessageId,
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
  } = useSmartQA(chatTopic);

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSourcesOpen, setIsSourcesOpen] = useState(false);

  useEffect(() => {
    if (!chatTopic) {
      return;
    }

    const conversation = findConversationBySlug(conversations, chatTopic);

    if (!conversation) {
      navigate("/smart-qa", { replace: true });
    }
  }, [chatTopic, conversations, navigate]);

  const handleSelectConversation = (conversationId) => {
    const conversation = conversations.find(
      (item) => item.id === conversationId,
    );

    if (conversation) {
      setSelectedMessageId(null);
      navigate(`/smart-qa/${conversation.slug}`);
    }
  };

  const handleNewConversation = () => {
    const conversation = startNewConversation();
    setSelectedMessageId(null);
    navigate(`/smart-qa/${conversation.slug}`);
    setIsHistoryOpen(false);
  };

  const handleDeleteConversation = (conversationId) => {
    const isActiveConversation = activeConversation?.id === conversationId;

    deleteConversation(conversationId);

    if (isActiveConversation) {
      setSelectedMessageId(null);
      navigate("/smart-qa", { replace: true });
    }
  };

  const handleSendMessage = async (content) => {
    const nextSlug = await sendMessage(content);

    if (nextSlug) {
      navigate(`/smart-qa/${nextSlug}`);
    }
  };

  if (chatTopic && !activeConversation) {
    return null;
  }

  const showSources = !isBaseRoute && messages.length > 0;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-light-bg-page dark:bg-dark-bg-page">
      <ConversationSidebar
        conversations={conversations}
        activeConversationId={activeConversation?.id ?? null}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <ModuleNavBar
          onOpenSidebar={() => setIsHistoryOpen(true)}
          onOpenSources={() => setIsSourcesOpen(true)}
          showSourcesButton={showSources}
        />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-4">
            <SmartQAWorkspace
              files={uploadedFiles}
              onAddFiles={addFilesFromList}
              onAddUrl={addUrlSource}
              onRemoveFile={removeUploadedFile}
              messages={messages}
              inputValue={inputValue}
              onInputChange={setInputValue}
              onSendMessage={handleSendMessage}
              isThinking={isThinking}
              selectedMessageId={selectedMessageId}
              onSelectMessage={setSelectedMessageId}
            />
          </div>

          {showSources && (
            <div className="hidden min-h-0 w-[360px] shrink-0 overflow-hidden border-l border-light-border xl:block dark:border-dark-border">
              <div className="h-full p-4">
                <SourcesPanel
                  sources={selectedSources}
                  isLoading={isSourcesLoading}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {isSourcesOpen && showSources && (
        <>
          <button
            type="button"
            aria-label="Close sources panel"
            onClick={() => setIsSourcesOpen(false)}
            className="fixed inset-0 z-40 bg-primary-dark/50 backdrop-blur-[1px] xl:hidden"
          />
          <div className="fixed inset-y-0 right-0 z-50 w-[min(100%,360px)] p-4 xl:hidden">
            <SourcesPanel
              sources={selectedSources}
              isLoading={isSourcesLoading}
              showClose
              onClose={() => setIsSourcesOpen(false)}
            />
          </div>
        </>
      )}
    </div>
  );
}
