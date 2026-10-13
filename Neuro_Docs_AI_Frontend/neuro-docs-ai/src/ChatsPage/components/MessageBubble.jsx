import { Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function MessageBubble({
  role = "assistant",
  text = "",
  typing = false,
}) {
  const isUser = role === "user";
  const isEmpty = !text || text.length === 0;

  return (
    <div
      className={`flex gap-2.5 sm:gap-3 animate-msg-in ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-lg bg-primary-fade flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-primary" />
        </div>
      )}

      <div
        className={`max-w-[85%] sm:max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
          isUser
            ? "bg-primary text-white rounded-br-md whitespace-pre-wrap"
            : "bg-bg-light border border-border-default text-text-primary rounded-bl-md markdown-content"
        }`}
      >
        {isEmpty && typing && (
          <span className="inline-block min-w-[10px]">&nbsp;</span>
        )}

        {isUser && text}

        {!isUser && text && (
          <ReactMarkdown
            components={{
              p: ({ node, children, ...props }) => {
                const isLastP = node?.position?.end?.offset === text.length;
                return (
                  <p {...props}>
                    {children}
                    {typing && isLastP && (
                      <span
                        className="inline-block w-[2px] h-[1em] ml-0.5 align-[-0.15em] bg-primary animate-[blink_1s_steps(2)_infinite]"
                        aria-hidden="true"
                      />
                    )}
                  </p>
                );
              },
            }}
          >
            {text}
          </ReactMarkdown>
        )}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div
      className="flex gap-2.5 sm:gap-3 animate-msg-in"
      aria-label="Assistant is typing"
    >
      <div className="w-8 h-8 rounded-lg bg-primary-fade flex items-center justify-center shrink-0">
        <Sparkles className="w-4 h-4 text-primary" />
      </div>
      <div className="px-4 py-3.5 rounded-2xl rounded-bl-md bg-bg-light border border-border-default flex items-center gap-1.5">
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"
            style={{ animationDelay: `${d}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
