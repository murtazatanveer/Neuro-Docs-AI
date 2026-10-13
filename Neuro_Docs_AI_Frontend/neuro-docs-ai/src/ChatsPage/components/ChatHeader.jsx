import { useState, useEffect } from "react";
import {
  Menu,
  Plus,
  ChevronDown,
  Check,
  MessageSquareText,
  GitCompare,
  Mic,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "qa", label: "Smart Q&A", icon: MessageSquareText },
  { id: "compare", label: "Document Similarity", icon: GitCompare },
  { id: "interview", label: "Mock Interview", icon: Mic },
];

export default function ChatHeader({
  chat,
  sidebarOpen,
  onToggleSidebar,
  onNewChat,
  activeTab,
  onChangeTab,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const current = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];
  const CurrentIcon = current.icon;

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="relative z-30 shrink-0 h-14 sm:h-16 px-3 sm:px-5 flex items-center justify-between gap-3 border-b border-border-default bg-bg/90 backdrop-blur">
      {/* Left: sidebar toggle + title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={sidebarOpen}
          className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-text-secondary hover:text-primary hover:bg-primary-fade active:bg-primary-fade transition-colors duration-150 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h1 className="text-sm sm:text-base font-semibold text-primary truncate leading-tight">
          {chat?.title || "NeuroDocs AI"}
        </h1>
      </div>

      {/* Right: new chat + mode switcher */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onNewChat}
          aria-label="New chat"
          title="New chat"
          className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl border border-border-default bg-bg flex items-center justify-center text-text-secondary hover:text-primary hover:border-primary/40 hover:bg-primary-fade active:scale-95 transition-all duration-150"
        >
          <Plus className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className={`h-10 sm:h-9 pl-2.5 pr-2 rounded-xl border flex items-center gap-2 text-sm font-medium transition-colors duration-150 ${
              menuOpen
                ? "bg-primary-fade border-primary/40 text-primary"
                : "bg-bg border-border-default text-text-primary hover:bg-primary-fade hover:border-primary/40"
            }`}
          >
            <CurrentIcon className="w-4 h-4 text-primary" />
            <span className="hidden sm:inline">{current.label}</span>
            <ChevronDown
              className={`w-4 h-4 text-text-light transition-transform duration-200 ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 z-40 w-64 max-w-[calc(100vw-1.5rem)] origin-top-right bg-card rounded-2xl shadow-brand-lg border border-border-default p-1.5 animate-dropdown"
              >
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      role="menuitem"
                      onClick={() => {
                        onChangeTab(item.id);
                        setMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-sm font-medium transition-colors duration-150 ${
                        isActive
                          ? "bg-primary text-white"
                          : "text-text-primary hover:bg-primary-fade"
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive
                            ? "bg-white/15 text-white"
                            : "bg-primary-fade text-primary"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="truncate">{item.label}</span>
                      {isActive && (
                        <Check className="w-4 h-4 ml-auto text-white" />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
