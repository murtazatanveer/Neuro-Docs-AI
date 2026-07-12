import React from "react";
import { Sparkles } from "lucide-react";

const SummaryCard = ({ summary }) => {
  return (
    <div className="bg-light-bg-card dark:bg-dark-bg-card rounded-xl border border-light-border dark:border-dark-border shadow-sm p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-primary-accent/10 rounded-lg flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-primary-accent" />
        </div>
        <h3 className="text-lg font-semibold">AI-Powered Summary</h3>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-1">
            Main Similarities
          </h4>
          <p className="text-sm text-light-text-primary dark:text-dark-text-primary leading-relaxed">
            {summary.similarities}
          </p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-1">
            Key Differences
          </h4>
          <p className="text-sm text-light-text-primary dark:text-dark-text-primary leading-relaxed">
            {summary.differences}
          </p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-1">
            Overall Conclusion
          </h4>
          <p className="text-sm text-light-text-primary dark:text-dark-text-primary leading-relaxed bg-light-bg-input dark:bg-dark-bg-input rounded-lg p-3 border border-light-border dark:border-dark-border">
            {summary.conclusion}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SummaryCard;
