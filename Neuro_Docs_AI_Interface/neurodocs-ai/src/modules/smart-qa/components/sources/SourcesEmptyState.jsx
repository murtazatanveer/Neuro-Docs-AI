import { BookOpen } from "lucide-react";
import EmptyState from "../shared/EmptyState";

export default function SourcesEmptyState() {
  return (
    <EmptyState
      icon={BookOpen}
      title="No sources available"
      description="Source references will appear here when NeuroDocs AI responds with citations from your uploaded content."
      className="py-10"
    />
  );
}
