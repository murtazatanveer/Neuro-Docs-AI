import AccountMenu from "../../Common/Components/AccountMenu";
import FloatingNavButton from "../../Common/Components/FloatingNavButton";

export default function ChatHeader({
  chat,
  sidebarOpen,
  onToggleSidebar,
  onNewChat,
  activeTab,
  onChangeTab,
}) {
  return (
    <header className="relative z-30 shrink-0 h-16 px-4 sm:px-6 flex items-center justify-between gap-3 bg-card shadow-nav">
      {/* Left: sidebar toggle + active chat title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={sidebarOpen}
          className="h-9 px-3 rounded-full border border-border-default text-xs font-medium leading-none text-text-secondary hover:border-primary hover:text-brand hover:bg-primary-fade active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 shrink-0 cursor-pointer"
        >
          {sidebarOpen ? "Hide" : "Chats"}
        </button>

        <h1 className="text-base font-bold text-brand truncate leading-normal">
          {chat?.title || "New Chat"}
        </h1>
      </div>

      {/* Right: optional new chat (when sidebar hidden) + floating mode switcher + account icon */}
      <div className="flex items-center gap-3 shrink-0">
        {!sidebarOpen && (
          <button
            type="button"
            onClick={onNewChat}
            className="h-9 px-3 rounded-full border border-border-default text-xs font-medium leading-none text-text-secondary bg-transparent hover:border-primary hover:text-brand hover:bg-primary-fade active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 cursor-pointer"
          >
            New Chat
          </button>
        )}

        <FloatingNavButton activeTab={activeTab} onChangeTab={onChangeTab} />

        {/* Account icon — top-right corner of the Chats screen */}
        <AccountMenu />
      </div>
    </header>
  );
}
