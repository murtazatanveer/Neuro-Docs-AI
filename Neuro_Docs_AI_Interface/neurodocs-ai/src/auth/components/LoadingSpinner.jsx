import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ size = 18, className = "" }) {
  return (
    <Loader2
      size={size}
      aria-hidden="true"
      className={`animate-spin ${className}`}
    />
  );
}
