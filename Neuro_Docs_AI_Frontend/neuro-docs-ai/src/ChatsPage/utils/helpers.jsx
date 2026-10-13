export const DESKTOP_QUERY = "(min-width: 1024px)";

export const isDesktop = () =>
  typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches;

export const LANDING_BG =
  "bg-[radial-gradient(70%_50%_at_50%_0%,var(--color-primary-fade),transparent)]";
