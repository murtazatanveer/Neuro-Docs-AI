/* =========================================================
   Chats Skeleton — shown while auth is resolving
   ========================================================= */

function Shimmer({ className = "" }) {
  return (
    <div
      className={`relative overflow-hidden bg-bg-gray rounded-lg ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/70 to-transparent" />
    </div>
  );
}

export default function ChatsSkeleton() {
  return (
    <div className="h-dvh w-full flex bg-bg overflow-hidden">
      {/* ==================== SIDEBAR SKELETON ==================== */}
      <aside className="hidden lg:flex w-72 shrink-0 flex-col border-r border-border-default bg-bg">
        {/* Logo */}
        <div className="px-5 pt-5 pb-4">
          <Shimmer className="h-12 w-full rounded-xl" />
        </div>

        {/* New chat */}
        <div className="px-3 pb-3">
          <Shimmer className="h-10 w-full rounded-xl" />
        </div>

        {/* Chats list */}
        <div className="flex-1 min-h-0 border-t border-border-default">
          <div className="px-5 pt-4 pb-3">
            <Shimmer className="h-3 w-24" />
          </div>
          <div className="px-3 space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl">
                <Shimmer className="w-8 h-8 rounded-lg shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Shimmer className="h-3.5 w-3/4" />
                  <Shimmer className="h-2.5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border-default">
          <Shimmer className="h-3 w-32 mx-auto" />
        </div>
      </aside>

      {/* ==================== MAIN SKELETON ==================== */}
      <main className="flex-1 flex flex-col bg-bg min-w-0">
        {/* Header */}
        <div className="shrink-0 h-16 px-5 flex items-center justify-between border-b border-border-default">
          <div className="flex items-center gap-3">
            <Shimmer className="w-9 h-9 rounded-xl" />
            <Shimmer className="h-4 w-40" />
          </div>
          <div className="flex items-center gap-2">
            <Shimmer className="w-9 h-9 rounded-xl" />
            <Shimmer className="h-9 w-32 rounded-xl" />
          </div>
        </div>

        {/* Body — fake messages */}
        <div className="flex-1 overflow-hidden">
          <div className="max-w-3xl mx-auto px-6 py-6 space-y-6">
            {/* Assistant bubble */}
            <div className="flex gap-3 justify-start">
              <Shimmer className="w-8 h-8 rounded-lg shrink-0" />
              <div className="max-w-[75%] space-y-2 py-1">
                <Shimmer className="h-3.5 w-72 rounded-full" />
                <Shimmer className="h-3.5 w-64 rounded-full" />
                <Shimmer className="h-3.5 w-40 rounded-full" />
              </div>
            </div>

            {/* User bubble */}
            <div className="flex justify-end">
              <Shimmer className="h-10 w-48 rounded-2xl rounded-br-md" />
            </div>

            {/* Assistant bubble */}
            <div className="flex gap-3 justify-start">
              <Shimmer className="w-8 h-8 rounded-lg shrink-0" />
              <div className="max-w-[75%] space-y-2 py-1">
                <Shimmer className="h-3.5 w-80 rounded-full" />
                <Shimmer className="h-3.5 w-52 rounded-full" />
              </div>
            </div>

            {/* User bubble */}
            <div className="flex justify-end">
              <Shimmer className="h-10 w-40 rounded-2xl rounded-br-md" />
            </div>

            {/* Assistant bubble (typing) */}
            <div className="flex gap-3 justify-start">
              <Shimmer className="w-8 h-8 rounded-lg shrink-0" />
              <Shimmer className="h-10 w-32 rounded-2xl rounded-bl-md" />
            </div>
          </div>
        </div>

        {/* Input */}
        <div className="shrink-0 px-6 py-4 border-t border-border-default">
          <div className="max-w-3xl mx-auto">
            <Shimmer className="h-12 w-full rounded-2xl" />
          </div>
        </div>
      </main>
    </div>
  );
}
