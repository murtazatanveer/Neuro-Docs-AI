export default function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-light-hover dark:bg-dark-hover ${className}`}
    />
  );
}
