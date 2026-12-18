function Shimmer({ className = "" }) {
  return (
    <div
      className={`relative overflow-hidden bg-bg-gray rounded ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_ease-in-out_infinite] bg-white/20" />
    </div>
  );
}

function ShimmerBlock({ className = "" }) {
  return (
    <div
      className={`relative overflow-hidden bg-bg-gray rounded-xl ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_ease-in-out_infinite] bg-white/20" />
    </div>
  );
}

export default function ChatHistorySkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex justify-end">
        <ShimmerBlock className="h-10 w-56" />
      </div>

      <div className="flex gap-3 justify-start">
        <div className="w-8 h-8 rounded-lg bg-primary-fade shrink-0" />
        <div className="max-w-[75%] space-y-2 py-1">
          <Shimmer className="h-3 w-80" />
          <Shimmer className="h-3 w-72" />
          <Shimmer className="h-3 w-40" />
        </div>
      </div>

      <div className="flex justify-end">
        <ShimmerBlock className="h-10 w-40" />
      </div>

      <div className="flex gap-3 justify-start">
        <div className="w-8 h-8 rounded-lg bg-primary-fade shrink-0" />
        <div className="max-w-[75%] space-y-2 py-1">
          <Shimmer className="h-3 w-72" />
          <Shimmer className="h-3 w-56" />
        </div>
      </div>

      <div className="flex justify-end">
        <ShimmerBlock className="h-10 w-64" />
      </div>

      <div className="flex gap-3 justify-start">
        <div className="w-8 h-8 rounded-lg bg-primary-fade shrink-0" />
        <div className="max-w-[75%] space-y-2 py-1">
          <Shimmer className="h-3 w-96" />
          <Shimmer className="h-3 w-80" />
          <Shimmer className="h-3 w-64" />
          <Shimmer className="h-3 w-32" />
        </div>
      </div>
    </div>
  );
}
