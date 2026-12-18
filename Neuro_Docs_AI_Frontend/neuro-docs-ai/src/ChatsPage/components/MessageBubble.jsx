import MarkdownContent from "../../Common/Components/MarkdownContent";
import { AppLogo } from "../../Common/Components/BrandMark";

export default function MessageBubble({
  role = "assistant",
  text = "",
  typing = false,
}) {
  const isUser = role === "user";
  const isEmpty = !text || text.length === 0;

  return (
    <div
      className={`flex gap-3 animate-msg-in ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1"
          aria-hidden="true"
        >
          <AppLogo size={28} />
        </div>
      )}

      <div
        className={`max-w-[85%] sm:max-w-[76%] px-4 py-3 rounded-xl text-sm font-normal leading-normal break-words ${
          isUser
            ? "bg-primary text-white whitespace-pre-wrap"
            : "bg-card border border-border-default shadow-card text-text-primary markdown-content"
        }`}
      >
        {isEmpty && typing && (
          <span className="inline-block min-w-2.5">&nbsp;</span>
        )}

        {isUser && text}

        {!isUser && text && (
          <MarkdownContent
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
          </MarkdownContent>
        )}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div
      className="flex gap-3 animate-msg-in"
      aria-label="Assistant is typing"
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <AppLogo size={28} />
      </div>
      <div className="px-4 py-3 rounded-xl bg-card border border-border-default shadow-card flex items-center gap-2">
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
