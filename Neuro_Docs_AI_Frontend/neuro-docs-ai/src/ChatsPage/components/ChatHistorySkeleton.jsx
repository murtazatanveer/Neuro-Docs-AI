function Shimmer({ className = "" }) {
  return (
    <div
      className={`relative overflow-hidden bg-bg-gray rounded-full ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/70 to-transparent" />
    </div>
  );
}

function ShimmerBlock({ className = "" }) {
  return (
    <div
      className={`relative overflow-hidden bg-bg-gray rounded-2xl ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/70 to-transparent" />
    </div>
  );
}

export default function ChatHistorySkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* User message 1 */}
      <div className="flex justify-end">
        <ShimmerBlock className="h-10 w-56" />
      </div>

      {/* Assistant response 1 */}
      <div className="flex gap-2.5 sm:gap-3 justify-start">
        <div className="w-8 h-8 rounded-lg bg-primary-fade shrink-0" />
        <div className="max-w-[75%] space-y-2 py-1">
          <Shimmer className="h-3.5 w-80" />
          <Shimmer className="h-3.5 w-72" />
          <Shimmer className="h-3.5 w-40" />
        </div>
      </div>

      {/* User message 2 */}
      <div className="flex justify-end">
        <ShimmerBlock className="h-10 w-40" />
      </div>

      {/* Assistant response 2 */}
      <div className="flex gap-2.5 sm:gap-3 justify-start">
        <div className="w-8 h-8 rounded-lg bg-primary-fade shrink-0" />
        <div className="max-w-[75%] space-y-2 py-1">
          <Shimmer className="h-3.5 w-72" />
          <Shimmer className="h-3.5 w-56" />
        </div>
      </div>

      {/* User message 3 */}
      <div className="flex justify-end">
        <ShimmerBlock className="h-10 w-64" />
      </div>

      {/* Assistant response 3 */}
      <div className="flex gap-2.5 sm:gap-3 justify-start">
        <div className="w-8 h-8 rounded-lg bg-primary-fade shrink-0" />
        <div className="max-w-[75%] space-y-2 py-1">
          <Shimmer className="h-3.5 w-96" />
          <Shimmer className="h-3.5 w-80" />
          <Shimmer className="h-3.5 w-64" />
          <Shimmer className="h-3.5 w-32" />
        </div>
      </div>
    </div>
  );
}
