export const NAV_ITEMS = [
  { id: "qa", label: "Smart Q&A", path: "/chats" },
  { id: "compare", label: "Document Similarity", path: "/docs-similarity" },
  { id: "interview", label: "Mock Interview", path: "/interview" },
];

export function isNavItemActive(itemPath, pathname) {
  if (itemPath === "/interview") {
    return pathname.startsWith("/interview");
  }
  return pathname === itemPath;
}

export function getSafeInternalRedirect(fromLocation, fallback = "/chats") {
  const rawPath = fromLocation?.pathname;
  if (
    typeof rawPath === "string" &&
    rawPath.startsWith("/") &&
    !rawPath.startsWith("//") &&
    !rawPath.startsWith("/login") &&
    !rawPath.startsWith("/signup")
  ) {
    const search = typeof fromLocation.search === "string" ? fromLocation.search : "";
    return `${rawPath}${search}`;
  }
  return fallback;
}
