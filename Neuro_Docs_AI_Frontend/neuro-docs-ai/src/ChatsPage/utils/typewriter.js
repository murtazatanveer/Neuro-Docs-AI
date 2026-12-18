export function typewrite(
  fullText,
  onUpdate,
  speedMs = 15,
  startIndex = 0,
  signal,
) {
  return new Promise((resolve) => {
    const text = String(fullText ?? "");
    let i = Math.max(0, Math.min(startIndex, text.length));
    let timerId = null;

    const cleanup = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      if (signal) {
        signal.removeEventListener("abort", onAbort);
      }
    };

    const onAbort = () => {
      cleanup();
      resolve();
    };

    if (signal?.aborted) {
      resolve();
      return;
    }
    if (signal) {
      signal.addEventListener("abort", onAbort, { once: true });
    }

    function tick() {
      if (signal?.aborted) {
        cleanup();
        resolve();
        return;
      }
      i++;
      onUpdate(text.slice(0, i));
      if (i < text.length) {
        timerId = setTimeout(tick, speedMs);
      } else {
        cleanup();
        resolve();
      }
    }

    if (text.length === 0) {
      onUpdate("");
      cleanup();
      resolve();
      return;
    }

    if (i >= text.length) {
      onUpdate(text);
      cleanup();
      resolve();
      return;
    }

    tick();
  });
}
