import { AlertCircle } from "lucide-react";

export default function FormError({ message, id }) {
  if (!message) {
    return null;
  }

  return (
    <div
      id={id}
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-status-error/20 bg-status-error/10 px-4 py-3 text-sm text-status-error dark:border-status-error/30 dark:bg-status-error/15"
    >
      <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
