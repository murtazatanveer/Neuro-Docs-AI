export const DIFFICULTY_STYLES = {
  easy: "bg-tea-100 text-forest-700 border-tea-300",
  medium: "bg-primary-fade text-primary border-primary/25",
  hard: "bg-warning/10 text-warning border-warning/30",
  mixed: "bg-bg-gray text-forest-600 border-border-default",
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
      badge: "bg-primary-fade text-primary border-primary/30",
      dot: "bg-primary",
      ring: "var(--color-primary)",
    };
  }
  if (value === "partial") {
    return {
      label: "Partially correct",
      badge: "bg-warning/10 text-warning border-warning/30",
      dot: "bg-warning",
      ring: "var(--color-warning)",
    };
  }
  return {
    label: "Incorrect",
    badge: "bg-error/10 text-error border-error/30",
    dot: "bg-error",
    ring: "var(--color-error)",
  };
}

export function performanceMeta(percentage) {
  if (percentage >= 90) {
    return {
      label: "Outstanding",
      message: "You demonstrated a strong, detailed understanding of the document.",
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
      message: "You covered the core ideas, but a few details need work.",
    };
  }
  if (percentage >= 40) {
    return {
      label: "Needs practice",
      message: "Review the document and focus on the missed points below.",
    };
  }
  return {
    label: "Keep going",
    message: "Revisit the source material and try another session to improve.",
  };
}
