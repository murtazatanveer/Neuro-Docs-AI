export function createConversationSlug(title, id = "") {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);

  if (base) {
    return base;
  }

  const suffix = id.replace(/^conv-/, "").slice(-6) || "new";
  return `conversation-${suffix}`;
}

export function ensureUniqueSlug(slug, conversations, excludeId = null) {
  const existing = conversations.filter(
    (conversation) =>
      conversation.slug === slug && conversation.id !== excludeId,
  );

  if (existing.length === 0) {
    return slug;
  }

  let counter = 2;
  let candidate = `${slug}-${counter}`;

  while (
    conversations.some(
      (conversation) =>
        conversation.slug === candidate && conversation.id !== excludeId,
    )
  ) {
    counter += 1;
    candidate = `${slug}-${counter}`;
  }

  return candidate;
}

export function findConversationBySlug(conversations, slug) {
  return conversations.find((conversation) => conversation.slug === slug) ?? null;
}
