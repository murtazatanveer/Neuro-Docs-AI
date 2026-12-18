import { useEffect, useState } from "react";

export default function useCountUp(target, { max = 100, durationMs = 1400 } = {}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const safeTarget = Math.max(0, Math.min(max, Number(target) || 0));

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || safeTarget === 0) {
      const id = requestAnimationFrame(() => setDisplay(safeTarget));
      return () => cancelAnimationFrame(id);
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = safeTarget * eased;
      setDisplay(t < 1 ? Math.round(next * 10) / 10 : safeTarget);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, max, durationMs]);

  return display;
}
