import React, { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle, XCircle } from "lucide-react";

const MatchingSection = ({ title, similarity, matchContent, diffContent }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-light-bg-card dark:bg-dark-bg-card rounded-xl border border-light-border dark:border-dark-border shadow-sm overflow-hidden transition-all duration-200">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-light-hover dark:hover:bg-dark-hover transition-colors"
      >
        <div className="flex items-center gap-3">
          <div
            className={`px-2.5 py-1 rounded-full text-xs font-medium ${similarity >= 70 ? "bg-status-success/10 text-status-success" : "bg-primary-accent/10 text-primary-accent"}`}
          >
            {similarity}% Match
          </div>
          <h4 className="text-sm font-medium text-light-text-primary dark:text-dark-text-primary">
            {title}
          </h4>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-light-text-tertiary dark:text-dark-text-tertiary" />
        ) : (
          <ChevronDown className="w-4 h-4 text-light-text-tertiary dark:text-dark-text-tertiary" />
        )}
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-4 pt-0 border-t border-light-border dark:border-dark-border">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Matching Content */}
            <div className="bg-status-success/5 dark:bg-status-success/10 rounded-lg p-3 border border-status-success/20">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-status-success" />
                <span className="text-xs font-medium text-status-success">
                  Matching Content
                </span>
              </div>
              <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                {matchContent}
              </p>
            </div>

            {/* Different Content */}
            <div className="bg-status-error/5 dark:bg-status-error/10 rounded-lg p-3 border border-status-error/20">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="w-4 h-4 text-status-error" />
                <span className="text-xs font-medium text-status-error">
                  Different Content
                </span>
              </div>
              <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                {diffContent}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchingSection;
