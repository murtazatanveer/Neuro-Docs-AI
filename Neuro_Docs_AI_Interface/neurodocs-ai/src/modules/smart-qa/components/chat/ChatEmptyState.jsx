import { MessageCircle } from "lucide-react";
import EmptyState from "../shared/EmptyState";

export default function ChatEmptyState({ onSuggestedQuestion }) {
  return (
    <EmptyState
      icon={MessageCircle}
      title="Start your conversation"
      description="Ask a question about your uploaded documents, websites, or videos. NeuroDocs AI will answer with direct references to your source material."
      action={
        onSuggestedQuestion && (
          <p className="text-xs text-light-text-tertiary dark:text-dark-text-tertiary">
            Try one of the suggested questions below to get started.
          </p>
        )
      }
      className="border-none bg-transparent py-2"
    />
  );
}
