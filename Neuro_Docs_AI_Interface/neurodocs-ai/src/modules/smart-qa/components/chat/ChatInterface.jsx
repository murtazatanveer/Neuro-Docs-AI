import { useEffect, useRef } from "react";
import ChatEmptyState from "./ChatEmptyState";
import ChatInput from "./ChatInput";
import ChatMessage from "./ChatMessage";
import SuggestedQuestions from "./SuggestedQuestions";
import ThinkingIndicator from "./ThinkingIndicator";

export default function ChatInterface({
  messages,
  inputValue,
  onInputChange,
  onSendMessage,
  isThinking,
  selectedMessageId,
  onSelectMessage,
  conversationTitle,
}) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const hasMessages = messages.length > 0;

  return (
    <section className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-light-border bg-light-bg-card shadow-[0_4px_20px_var(--tw-shadow-color)] shadow-light-shadow dark:border-dark-border dark:bg-dark-bg-card dark:shadow-dark-shadow">
      <div className="shrink-0 border-b border-light-border px-4 py-3 dark:border-dark-border">
        <h2 className="text-lg font-semibold text-light-text-primary dark:text-dark-text-primary">
          {conversationTitle ?? "Conversation"}
        </h2>
        <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
          Ask follow-up questions — context is preserved across the chat
        </p>
      </div>

      <div
        ref={scrollRef}
        className="smart-qa-scroll min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5"
        aria-live="polite"
      >
        {!hasMessages && !isThinking ? (
          <ChatEmptyState onSuggestedQuestion={onSendMessage} />
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              isSelected={selectedMessageId === message.id}
              onSelect={onSelectMessage}
            />
          ))
        )}

        {isThinking && <ThinkingIndicator />}
      </div>

      <SuggestedQuestions
        onSelect={onSendMessage}
        disabled={isThinking}
      />

      <div className="shrink-0">
        <ChatInput
          value={inputValue}
          onChange={onInputChange}
          onSubmit={onSendMessage}
          disabled={isThinking}
        />
      </div>
    </section>
  );
}
