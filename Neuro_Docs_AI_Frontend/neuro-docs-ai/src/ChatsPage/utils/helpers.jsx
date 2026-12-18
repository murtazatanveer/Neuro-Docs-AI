export const DESKTOP_QUERY = "(min-width: 1024px)";

export const isDesktop = () =>
  typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches;

/* Solid Neutral Warm canvas — Starbucks design system uses solid color-blocks, no gradients */
export const LANDING_BG = "bg-bg";
