import { Link2, Video, FileText } from "lucide-react";

export default function SourceIcon({ type }) {
  if (type === "youtube") return <Video className="w-3.5 h-3.5 text-error" />;
  if (type === "url") return <Link2 className="w-3.5 h-3.5 text-info" />;
  return <FileText className="w-3.5 h-3.5 text-primary" />;
}
