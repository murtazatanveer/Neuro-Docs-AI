import docLight from "../../ChatsPage/assets/doc.png";
import docDark from "../../ChatsPage/assets/doc-dark.png";
import webLight from "../../ChatsPage/assets/webicon.png";
import webDark from "../../ChatsPage/assets/webicon-dark.png";
import { useThemeStore } from "../../Configuration/themeStore";

export default function SourceIcon({ type, size = 20, className = "" }) {
  const theme = useThemeStore((s) => s.theme);
  const isDark = theme === "dark";
  const normalized = String(type || "document").toLowerCase();

  if (normalized === "youtube") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${className}`}
      >
        <path
          d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.52A3.01 3.01 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3.01 3.01 0 0 0 2.12-2.13A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8Z"
          fill="#FF0000"
        />
        <path d="M9.6 15.6V8.4L15.85 12 9.6 15.6Z" fill="#FFFFFF" />
      </svg>
    );
  }

  let src = isDark ? docDark : docLight;
  if (
    normalized === "website" ||
    normalized === "url" ||
    normalized === "web"
  ) {
    src = isDark ? webDark : webLight;
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`object-cover shrink-0 ${className}`}
    />
  );
}
