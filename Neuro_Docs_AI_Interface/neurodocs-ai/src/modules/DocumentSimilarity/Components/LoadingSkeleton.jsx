import React from "react";

export const UploadSkeleton = () => (
  <div className="w-full bg-light-bg-card dark:bg-dark-bg-card border-2 border-dashed border-light-border dark:border-dark-border rounded-2xl p-12 animate-pulse">
    <div className="flex flex-col items-center">
      <div className="w-20 h-20 bg-light-border dark:bg-dark-border rounded-2xl mb-4"></div>
      <div className="h-6 w-48 bg-light-border dark:bg-dark-border rounded mb-2"></div>
      <div className="h-4 w-64 bg-light-border dark:bg-dark-border rounded mb-6"></div>
      <div className="h-10 w-40 bg-light-border dark:bg-dark-border rounded"></div>
    </div>
  </div>
);

export const ResultsSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="flex flex-col items-center p-8 bg-light-bg-card dark:bg-dark-bg-card rounded-xl border border-light-border dark:border-dark-border">
      <div className="w-32 h-32 bg-light-border dark:bg-dark-border rounded-full mb-4"></div>
      <div className="h-6 w-32 bg-light-border dark:bg-dark-border rounded"></div>
    </div>
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-16 bg-light-bg-card dark:bg-dark-bg-card border border-light-border dark:border-dark-border rounded-xl"
        ></div>
      ))}
    </div>
  </div>
);
