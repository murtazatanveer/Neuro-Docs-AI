import { Bot, UserRound } from "lucide-react";
import InlineSources from "../sources/InlineSources";

export default function ChatMessage({
  message,
  isSelected,
  onSelect,
}) {
  const isUser = message.role === "user";

  return (
    <article
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          isUser
            ? "bg-primary-accent text-primary-dark"
            : "bg-support-navy/15 text-support-navy dark:bg-support-navy/25 dark:text-support-gold"
        }`}
      >
        {isUser ? <UserRound size={18} /> : <Bot size={18} />}
      </div>

      <div
        className={`max-w-[85%] space-y-2 sm:max-w-[75%] ${
          isUser ? "items-end text-right" : "items-start text-left"
        }`}
      >
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm transition-all duration-200 ${
            isUser
              ? "rounded-tr-md bg-primary-accent text-primary-dark"
              : `rounded-tl-md border bg-light-bg-card text-light-text-primary dark:bg-dark-bg-card dark:text-dark-text-primary ${
                  isSelected
                    ? "border-primary-accent/40 ring-1 ring-primary-accent/20"
                    : "border-light-border dark:border-dark-border"
                }`
          }`}
        >
          <p>{message.content}</p>
        </div>

        <div
          className={`flex items-center gap-2 text-xs text-light-text-tertiary dark:text-dark-text-tertiary ${
            isUser ? "justify-end" : "justify-start"
          }`}
        >
          <span>{isUser ? "You" : "NeuroDocs AI"}</span>
          <span aria-hidden="true">·</span>
          <time>{message.timestamp}</time>
        </div>

        {!isUser && message.sources?.length > 0 && (
          <InlineSources
            sources={message.sources}
            isActive={isSelected}
            onViewSources={() => onSelect(message.id)}
          />
        )}
      </div>
    </article>
  );
}
