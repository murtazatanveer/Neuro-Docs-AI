import {
  CirclePlay,
  FileText,
  FileType,
  Globe,
  Link2,
} from "lucide-react";

const iconMap = {
  pdf: FileText,
  docx: FileType,
  txt: FileText,
  url: Globe,
  youtube: CirclePlay,
};

const colorMap = {
  pdf: "text-status-error bg-status-error/10",
  docx: "text-support-navy bg-support-navy/10",
  txt: "text-light-text-secondary bg-light-hover dark:text-dark-text-secondary dark:bg-dark-hover",
  url: "text-status-success bg-status-success/10",
  youtube: "text-status-error bg-status-error/10",
};

export default function FileTypeIcon({ type, size = 18, className = "" }) {
  const Icon = iconMap[type] ?? Link2;
  const colors = colorMap[type] ?? colorMap.txt;

  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${colors} ${className}`}
    >
      <Icon size={size} aria-hidden="true" />
    </div>
  );
}
