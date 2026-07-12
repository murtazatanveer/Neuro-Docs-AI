import { History, Plus, X } from "lucide-react";
import EmptyState from "../shared/EmptyState";
import ConversationItem from "./ConversationItem";

export default function ConversationSidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close conversation history"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-primary-dark/50 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(100%,320px)] flex-col border-r border-light-border bg-light-bg-page transition-transform duration-300 dark:border-dark-border dark:bg-dark-bg-page lg:static lg:z-auto lg:h-full lg:w-[320px] lg:shrink-0 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between border-b border-light-border px-4 py-4 dark:border-dark-border">
          <div>
            <h2 className="text-base font-semibold text-light-text-primary dark:text-dark-text-primary">
              Conversation History
            </h2>
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
              Previous Q&amp;A sessions
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-light-text-tertiary transition-colors duration-200 hover:bg-light-hover lg:hidden dark:text-dark-text-tertiary dark:hover:bg-dark-hover"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={onNewConversation}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary-accent text-sm font-semibold text-primary-dark transition-colors duration-200 hover:bg-primary-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/40"
          >
            <Plus size={16} />
            New Conversation
          </button>
        </div>

        <div className="smart-qa-scroll flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {conversations.length === 0 ? (
            <EmptyState
              icon={History}
              title="No chat history yet"
              description="Your previous conversations will appear here once you start asking questions."
              className="mx-1 py-8"
            />
          ) : (
            conversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                isActive={conversation.id === activeConversationId}
                onSelect={(id) => {
                  onSelectConversation(id);
                  onClose?.();
                }}
                onDelete={onDeleteConversation}
              />
            ))
          )}
        </div>
      </aside>
    </>
  );
}
