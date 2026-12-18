function Shimmer({ className = "" }) {
  return (
    <div
      className={`relative overflow-hidden bg-bg-gray rounded ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_ease-in-out_infinite] bg-white/20" />
    </div>
  );
}

export default function ChatsSkeleton() {
  return (
    <div className="h-dvh w-full flex bg-bg overflow-hidden">
      <aside className="hidden lg:flex w-72 shrink-0 flex-col border-r border-border-default bg-sidebar">
        <div className="p-4">
          <Shimmer className="h-12 w-full rounded-xl" />
        </div>
        <div className="px-4 pb-4">
          <Shimmer className="h-9 w-full rounded-full" />
        </div>
        <div className="flex-1 min-h-0 border-t border-border-default">
          <div className="px-4 pt-5 pb-2">
            <Shimmer className="h-3 w-28" />
          </div>
          <div className="px-3 space-y-1">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-xl">
                <Shimmer className="w-8 h-8 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <Shimmer className="h-3 w-3/4" />
                  <Shimmer className="h-2 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="px-4 py-3 border-t border-border-default">
          <Shimmer className="h-3 w-32" />
        </div>
      </aside>

      <main className="flex-1 flex flex-col bg-bg min-w-0">
        <div className="shrink-0 h-16 px-4 sm:px-6 flex items-center justify-between bg-card shadow-nav">
          <div className="flex items-center gap-3">
            <Shimmer className="w-9 h-9 rounded-full" />
            <Shimmer className="h-4 w-40" />
          </div>
          <div className="flex items-center gap-2">
            <Shimmer className="w-9 h-9 rounded-full" />
            <Shimmer className="h-9 w-32 rounded-full" />
            <Shimmer className="w-9 h-9 rounded-full" />
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
            <div className="flex gap-3 justify-start">
              <Shimmer className="w-8 h-8 rounded-lg shrink-0" />
              <div className="max-w-[75%] space-y-2 py-1">
                <Shimmer className="h-3 w-72" />
                <Shimmer className="h-3 w-64" />
                <Shimmer className="h-3 w-40" />
              </div>
            </div>
            <div className="flex justify-end">
              <Shimmer className="h-10 w-48 rounded-xl" />
            </div>
            <div className="flex gap-3 justify-start">
              <Shimmer className="w-8 h-8 rounded-lg shrink-0" />
              <div className="max-w-[75%] space-y-2 py-1">
                <Shimmer className="h-3 w-80" />
                <Shimmer className="h-3 w-52" />
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 px-4 sm:px-6 py-4">
          <div className="max-w-3xl mx-auto">
            <Shimmer className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </main>
    </div>
  );
}
