export function typewrite(fullText, onUpdate, speedMs = 15, startIndex = 0) {
  return new Promise((resolve) => {
    const text = String(fullText ?? "");
    let i = Math.max(0, Math.min(startIndex, text.length));

    function tick() {
      i++;
      onUpdate(text.slice(0, i));
      if (i < text.length) {
        setTimeout(tick, speedMs);
      } else {
        resolve();
      }
    }

    if (text.length === 0) {
      onUpdate("");
      resolve();
      return;
    }

    if (i >= text.length) {
      onUpdate(text);
      resolve();
      return;
    }

    tick();
  });
}
