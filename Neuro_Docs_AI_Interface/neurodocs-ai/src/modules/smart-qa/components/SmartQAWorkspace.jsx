import { useEffect, useRef } from "react";
import ChatEmptyState from "./chat/ChatEmptyState";
import ChatInput from "./chat/ChatInput";
import ChatMessage from "./chat/ChatMessage";
import SuggestedQuestions from "./chat/SuggestedQuestions";
import ThinkingIndicator from "./chat/ThinkingIndicator";
import UploadSection from "./upload/UploadSection";

export default function SmartQAWorkspace({
  files,
  onAddFiles,
  onAddUrl,
  onRemoveFile,
  messages,
  inputValue,
  onInputChange,
  onSendMessage,
  isThinking,
  selectedMessageId,
  onSelectMessage,
}) {
  const scrollRef = useRef(null);
  const hasMessages = messages.length > 0;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  return (
    <section className="mx-auto flex h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-light-border bg-light-bg-card shadow-[0_4px_20px_var(--tw-shadow-color)] shadow-light-shadow dark:border-dark-border dark:bg-dark-bg-card dark:shadow-dark-shadow">
      <div
        ref={scrollRef}
        className="smart-qa-scroll min-h-0 flex-1 overflow-y-auto"
        aria-live="polite"
      >
        <UploadSection
          files={files}
          onAddFiles={onAddFiles}
          onAddUrl={onAddUrl}
          onRemoveFile={onRemoveFile}
          embedded
        />

        <div className="border-t border-light-border px-4 py-6 sm:px-6 dark:border-dark-border">
          {!hasMessages && !isThinking ? (
            <ChatEmptyState onSuggestedQuestion={onSendMessage} />
          ) : (
            <div className="space-y-5">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isSelected={selectedMessageId === message.id}
                  onSelect={onSelectMessage}
                />
              ))}
            </div>
          )}

          {isThinking && (
            <div className="mt-5">
              <ThinkingIndicator />
            </div>
          )}

          {!hasMessages && !isThinking && (
            <SuggestedQuestions
              onSelect={onSendMessage}
              disabled={isThinking}
              embedded
            />
          )}
        </div>
      </div>

      <ChatInput
        value={inputValue}
        onChange={onInputChange}
        onSubmit={onSendMessage}
        disabled={isThinking}
        embedded
      />
    </section>
  );
}
