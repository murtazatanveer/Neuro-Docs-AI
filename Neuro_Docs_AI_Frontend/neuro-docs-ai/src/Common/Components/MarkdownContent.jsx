import ReactMarkdown from "react-markdown";

function isSafeHttpUrl(href) {
  if (!href) return false;
  try {
    const parsed = new URL(href, window.location.origin);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function SafeLink({ href, children, ...props }) {
  if (!isSafeHttpUrl(href)) {
    return <span>{children}</span>;
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    >
      {children}
    </a>
  );
}

export default function MarkdownContent({ children, components }) {
  return (
    <ReactMarkdown
      components={{
        a: SafeLink,
        ...components,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
