export const DIFFICULTY_STYLES = {
  easy: "bg-primary-fade text-brand border-primary/25",
  medium: "bg-gold-surface text-rewards-text border-gold/40",
  hard: "bg-error-bg text-error border-error/30",
  mixed: "bg-bg-light text-text-primary border-border-default",
};

export function prettyDifficulty(value) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatScore(score) {
  const value = Number(score);
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function correctnessMeta(value) {
  if (value === "correct") {
    return {
      label: "Correct",
      badge: "bg-[#14532d] text-white border-[#22c55e]/50",
      ring: "#22c55e",
    };
  }
  if (value === "partial") {
    return {
      label: "Partially correct",
      badge: "bg-warning-bg text-warning border-warning/40",
      ring: "var(--sb-gold)",
    };
  }
  return {
    label: "Incorrect",
    badge: "bg-[#991b1b] text-white border-[#ef4444]/60",
    ring: "#ef4444",
  };
}

export function performanceMeta(percentage) {
  if (percentage >= 90) {
    return {
      label: "Outstanding",
      message:
        "You demonstrated a strong, detailed command of the source material.",
    };
  }
  if (percentage >= 75) {
    return {
      label: "Strong performance",
      message: "Your answers were mostly accurate with only minor gaps.",
    };
  }
  if (percentage >= 60) {
    return {
      label: "Good foundation",
      message: "You covered the core ideas, with a few details to sharpen.",
    };
  }
  if (percentage >= 40) {
    return {
      label: "Needs practice",
      message: "Review your document and focus on the missed points below.",
    };
  }
  return {
    label: "Keep going",
    message: "Revisit the source material and try another session to improve.",
  };
}
