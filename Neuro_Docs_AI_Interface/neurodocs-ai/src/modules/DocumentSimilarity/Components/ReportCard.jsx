import React from "react";
import { Download, FileText } from "lucide-react";

const ReportCard = ({ report }) => {
  return (
    <div className="bg-light-bg-card dark:bg-dark-bg-card rounded-xl border border-light-border dark:border-dark-border shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-support-navy/10 rounded-lg flex items-center justify-center">
            <FileText className="w-4 h-4 text-support-navy" />
          </div>
          <h3 className="text-lg font-semibold">Comparison Report</h3>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-light-bg-input dark:bg-dark-bg-input border border-light-border dark:border-dark-border rounded-lg text-sm font-medium hover:bg-light-hover dark:hover:bg-dark-hover transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary-accent text-white rounded-lg text-sm font-medium hover:bg-primary-accent-hover transition-colors">
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-light-bg-input dark:bg-dark-bg-input rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-primary-accent">
            {report.overallScore}%
          </p>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1">
            Overall Score
          </p>
        </div>
        <div className="bg-light-bg-input dark:bg-dark-bg-input rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-status-success">
            {report.matchingSections}
          </p>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1">
            Matching Sections
          </p>
        </div>
        <div className="bg-light-bg-input dark:bg-dark-bg-input rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-status-error">
            {report.differentSections}
          </p>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1">
            Different Sections
          </p>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
          Executive Summary
        </h4>
        <p className="text-sm text-light-text-primary dark:text-dark-text-primary leading-relaxed">
          {report.summary}
        </p>
      </div>
    </div>
  );
};

export default ReportCard;
