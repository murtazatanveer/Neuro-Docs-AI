import { useState } from "react";
import {
  GitCompare,
  LayoutGrid,
  Menu,
  MessageSquareText,
  Mic,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const MODULES = [
  {
    id: "smart-qa",
    label: "Smart Q&A",
    icon: MessageSquareText,
    href: "/smart-qa",
  },
  {
    id: "similarity",
    label: "Document Similarity",
    icon: GitCompare,
    href: "/documents-similarity",
  },
  {
    id: "interview",
    label: "Mock Interview",
    icon: Mic,
    href: "/mock-interview",
  },
];

function ModuleIcon({
  module,
  isActive,
  disabled,
  mobile = false,
  onNavigate,
}) {
  const Icon = module.icon;

  const boxClasses = isActive
    ? "bg-primary-accent text-primary-dark shadow-sm"
    : "bg-light-bg-card text-light-text-secondary ring-1 ring-light-border dark:bg-dark-bg-card dark:text-dark-text-secondary dark:ring-dark-border";

  const itemClasses = isActive
    ? "bg-primary-accent/10 ring-1 ring-primary-accent/25"
    : disabled
      ? "cursor-not-allowed opacity-50"
      : "hover:bg-light-hover dark:hover:bg-dark-hover";

  const content = (
    <div
      className={`flex flex-col items-center justify-center gap-2 rounded-2xl px-2 py-2.5 transition-all duration-200 ${itemClasses} ${
        mobile ? "h-[88px] w-full min-w-0" : "h-[72px] w-[132px]"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${boxClasses}`}
      >
        <Icon size={18} aria-hidden="true" />
      </div>
      <p
        className={`w-full text-center text-[10px] font-semibold leading-tight sm:text-[11px] ${
          isActive
            ? "text-primary-accent"
            : "text-light-text-primary dark:text-dark-text-primary"
        } ${mobile ? "line-clamp-2 px-1" : ""}`}
      >
        {module.label}
      </p>
    </div>
  );

  if (disabled) {
    return (
      <div
        aria-disabled="true"
        title={`${module.label} — coming soon`}
        className="min-w-0"
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      to={module.href}
      className="min-w-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/40"
      aria-current={isActive ? "page" : undefined}
      onClick={onNavigate}
    >
      {content}
    </Link>
  );
}

export default function ModuleNavBar({
  onOpenSidebar,
  onOpenSources,
  showSourcesButton = true,
}) {
  const location = useLocation();
  const [isModulesOpen, setIsModulesOpen] = useState(false);

  const isSmartQAActive = location.pathname.startsWith("/smart-qa");
  const isSimilarityActive = location.pathname.startsWith(
    "/documents-similarity",
  );
  const isInterviewActive = location.pathname.startsWith("/mock-interview");

  const handleNavigate = () => {
    setIsModulesOpen(false);
  };

  return (
    <header className="relative z-20 shrink-0 border-b border-light-border bg-light-bg-page dark:border-dark-border dark:bg-dark-bg-page">
      <div className="flex items-center gap-2 px-3 py-3 sm:px-4">
        {/* --- Mobile Hamburger Menu (ONLY for Smart Q&A) --- */}
        {isSmartQAActive && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open conversations menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-light-border bg-light-bg-card text-light-text-primary transition-all duration-200 hover:border-primary-accent/40 hover:bg-light-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/40 lg:hidden dark:border-dark-border dark:bg-dark-bg-card dark:text-dark-text-primary dark:hover:bg-dark-hover"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        )}

        {/* --- Mobile Module Menu Toggle (Always visible on mobile) --- */}
        <button
          type="button"
          onClick={() => setIsModulesOpen((current) => !current)}
          aria-label="Toggle modules menu"
          aria-expanded={isModulesOpen}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-light-border bg-light-bg-card text-light-text-primary transition-all duration-200 hover:border-primary-accent/40 hover:bg-light-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/40 lg:hidden dark:border-dark-border dark:bg-dark-bg-card dark:text-dark-text-primary dark:hover:bg-dark-hover"
        >
          {isModulesOpen ? (
            <X size={20} aria-hidden="true" />
          ) : (
            <LayoutGrid size={20} aria-hidden="true" />
          )}
        </button>

        {/* --- Desktop Module Navigation (Perfectly Centered) --- */}
        <nav
          aria-label="NeuroDocs AI modules"
          className="hidden min-w-0 flex-1 items-center justify-center gap-3 lg:flex"
        >
          {MODULES.map((module) => (
            <ModuleIcon
              key={module.id}
              module={module}
              isActive={
                (module.id === "smart-qa" && isSmartQAActive) ||
                (module.id === "similarity" && isSimilarityActive) ||
                (module.id === "interview" && isInterviewActive)
              }
              disabled={false}
              onNavigate={handleNavigate}
            />
          ))}
        </nav>

        {/* --- Right side spacer is gone, Sources button is gone --- */}
      </div>

      {/* --- Mobile Dropdown Menu --- */}
      {isModulesOpen && (
        <div className="overflow-visible border-t border-light-border px-3 py-4 lg:hidden dark:border-dark-border">
          <nav
            aria-label="NeuroDocs AI modules"
            className="mx-auto grid w-full max-w-lg grid-cols-3 gap-2 sm:gap-3"
          >
            {MODULES.map((module) => (
              <ModuleIcon
                key={module.id}
                module={module}
                isActive={
                  (module.id === "smart-qa" && isSmartQAActive) ||
                  (module.id === "similarity" && isSimilarityActive) ||
                  (module.id === "interview" && isInterviewActive)
                }
                disabled={false}
                mobile
                onNavigate={handleNavigate}
              />
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
