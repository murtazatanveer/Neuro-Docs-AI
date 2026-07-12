export default function UploadProgress({ progress = 0 }) {
  return (
    <div className="mt-3">
      <div className="mb-1.5 flex items-center justify-between text-xs text-light-text-tertiary dark:text-dark-text-tertiary">
        <span>Uploading...</span>
        <span>{Math.min(progress, 100)}%</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-light-hover dark:bg-dark-hover"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-primary-accent transition-all duration-200"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
}
