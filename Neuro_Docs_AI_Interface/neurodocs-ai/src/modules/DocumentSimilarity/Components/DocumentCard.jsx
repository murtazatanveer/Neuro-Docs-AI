import React from "react";
import { FileText, X, CheckCircle, Clock } from "lucide-react";

const DocumentCard = ({ document, onRemove }) => {
  const { id, name, size, status, icon } = document;

  const statusConfig = {
    uploaded: {
      icon: CheckCircle,
      color: "text-status-success",
      label: "Ready",
    },
    processing: {
      icon: Clock,
      color: "text-primary-accent",
      label: "Processing",
    },
    error: {
      icon: X,
      color: "text-status-error",
      label: "Error",
    },
  };

  const StatusIcon = statusConfig[status].icon;

  return (
    <div className="group relative flex items-center gap-4 p-4 bg-light-bg-card dark:bg-dark-bg-card rounded-xl border border-light-border dark:border-dark-border hover:border-primary-accent/50 dark:hover:border-primary-accent/50 transition-all duration-200 shadow-sm hover:shadow-md">
      {/* File Icon */}
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${icon === "pdf" ? "bg-status-error/10 text-status-error" : icon === "docx" ? "bg-support-navy/10 text-support-navy" : "bg-light-text-secondary/10 text-light-text-secondary"}`}
      >
        <FileText className="w-6 h-6" />
      </div>

      {/* File Details */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-light-text-primary dark:text-dark-text-primary truncate">
          {name}
        </h4>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-light-text-tertiary dark:text-dark-text-tertiary">
            {size}
          </span>
          <span
            className={`text-xs flex items-center gap-1 ${statusConfig[status].color}`}
          >
            <StatusIcon className="w-3 h-3" />
            {statusConfig[status].label}
          </span>
        </div>
      </div>

      {/* Remove Button */}
      <button
        onClick={() => onRemove(id)}
        className="p-2 rounded-lg bg-light-hover dark:bg-dark-hover text-light-text-tertiary dark:text-dark-text-tertiary hover:text-status-error hover:bg-status-error/10 dark:hover:bg-status-error/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
        aria-label="Remove document"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default DocumentCard;
