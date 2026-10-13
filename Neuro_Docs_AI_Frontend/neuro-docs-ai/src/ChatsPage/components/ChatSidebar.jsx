import { Plus, MessageSquare, Trash2 } from "lucide-react";
import logo from "../../assets/Logo.png";

export default function ChatSidebar({
  chats,
  activeId,
  open,
  onNewChat,
  onSelect,
  onDelete,
}) {
  return (
    <aside
      aria-label="Chat history"
      className={`fixed inset-y-0 left-0 z-50 overflow-hidden bg-bg
        transition-[transform,width,visibility] duration-300 ease-out
        lg:static lg:z-auto lg:translate-x-0 ${
          open
            ? "translate-x-0 visible lg:w-72 shadow-brand-lg lg:shadow-none"
            : "-translate-x-full invisible lg:w-0"
        }`}
    >
      <div className="w-72 max-w-[85vw] lg:max-w-none h-full flex flex-col border-r border-border-default">
        {/* Logo */}
        <div className="px-5 pt-5 pb-4">
          <div className="rounded-xl bg-bg-light border border-border-default px-3 py-2 shadow-brand-sm">
            <img
              src={logo}
              alt="NeuroDocs AI"
              className="w-full h-auto object-contain max-h-12 mx-auto"
            />
          </div>
        </div>

        {/* New chat */}
        <div className="px-3 pb-3">
          <button
            onClick={onNewChat}
            className="group w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-dark active:scale-[0.98] text-white text-sm font-semibold transition-all duration-150 shadow-brand-sm hover:shadow-brand-md"
          >
            <Plus className="w-4 h-4 transition-transform duration-200 group-hover:rotate-90" />
            New Chat
          </button>
        </div>

        {/* Chats list */}
        <div className="flex-1 min-h-0 overflow-y-auto border-t border-border-default">
          {chats.length === 0 ? (
            <EmptyChatList onNewChat={onNewChat} />
          ) : (
            <>
              <div className="px-5 pt-4 pb-2 text-xs font-semibold text-text-light">
                Recent chats
              </div>
              <div className="px-2 pb-3 space-y-1">
                {chats.map((c) => (
                  <ChatItem
                    key={c.id}
                    chat={c}
                    active={c.id === activeId}
                    onSelect={() => onSelect(c.id)}
                    onDelete={() => onDelete(c.id)}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="px-3 py-3 border-t border-border-default">
          <div className="text-[11px] text-text-light text-center">
            NeuroDocs AI · Chats
          </div>
        </div>
      </div>
    </aside>
  );
}

function ChatItem({ chat, active, onSelect, onDelete }) {
  const count = chat.sources.length;
  return (
    <div className="group relative">
      <button
        onClick={onSelect}
        aria-current={active ? "true" : undefined}
        className={`relative w-full flex items-center gap-3 pl-3 pr-10 py-2.5 rounded-xl text-left transition-all duration-150 border ${
          active
            ? "bg-primary-fade border-primary/25 shadow-brand-sm"
            : "bg-transparent border-transparent hover:bg-bg-light hover:border-border-default"
        }`}
      >
        <span
          className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full bg-primary transition-all duration-200 ${
            active ? "h-6 opacity-100" : "h-0 opacity-0"
          }`}
        />
        <span
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 ${
            active
              ? "bg-primary text-white"
              : "bg-bg-light border border-border-default text-text-light group-hover:text-primary group-hover:border-primary/30"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
        </span>

        <span className="flex-1 min-w-0">
          <span
            className={`block text-sm truncate ${
              active
                ? "font-semibold text-primary-dark"
                : "font-medium text-text-primary"
            }`}
          >
            {chat.title}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-text-secondary">
            {chat.ready ? (
              <>
                <span className="w-2 h-2 rounded-full bg-success" />
                <span>
                  {count} source{count > 1 ? "s" : ""}
                </span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-text-light" />
                <span>Needs a source</span>
              </>
            )}
          </span>
        </span>
      </button>

      <button
        onClick={onDelete}
        aria-label={`Delete chat: ${chat.title}`}
        className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-text-light hover:text-error hover:bg-error/10 transition-all duration-150 ${
          active
            ? "opacity-100"
            : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
        }`}
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

function EmptyChatList({ onNewChat }) {
  return (
    <div className="px-5 py-10 flex flex-col items-center text-center animate-fade-up">
      <div className="relative mb-4">
        <div className="w-14 h-14 rounded-2xl bg-primary-fade border border-primary/20 flex items-center justify-center">
          <MessageSquare className="w-6 h-6 text-primary" />
        </div>
        <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary border-2 border-bg flex items-center justify-center">
          <Plus className="w-3.5 h-3.5 text-white" />
        </span>
      </div>
      <h3 className="text-sm font-semibold text-text-primary">
        No conversations yet
      </h3>
      <p className="mt-1 text-xs text-text-secondary leading-relaxed max-w-[200px]">
        Your chats will show up here. Start one and add a source to ask
        questions about it.
      </p>
      <button
        onClick={onNewChat}
        className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary-dark active:scale-[0.98] text-white text-sm font-semibold transition-all duration-150 shadow-brand-sm"
      >
        <Plus className="w-4 h-4" />
        Start New Chat
      </button>
    </div>
  );
}
