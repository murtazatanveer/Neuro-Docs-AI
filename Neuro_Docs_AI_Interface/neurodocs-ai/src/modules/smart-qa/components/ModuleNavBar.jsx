import { useState } from "react";
import {
  GitCompare,
  LayoutGrid,
  Menu,
  MessageSquareText,
  Mic,
  PanelRightOpen,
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
    href: null,
  },
  {
    id: "interview",
    label: "Mock Interview",
    icon: Mic,
    href: null,
  },
];

function ModuleIcon({ module, isActive, disabled, compact = false }) {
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
      className={`flex h-[72px] w-[132px] flex-col items-center justify-center gap-2 rounded-2xl px-3 py-2.5 transition-all duration-200 ${itemClasses}`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${boxClasses}`}
      >
        <Icon size={18} aria-hidden="true" />
      </div>
      <p
        className={`text-center text-[11px] font-semibold leading-tight ${
          isActive
            ? "text-primary-accent"
            : "text-light-text-primary dark:text-dark-text-primary"
        } ${compact ? "line-clamp-2" : ""}`}
      >
        {module.label}
      </p>
    </div>
  );

  if (disabled || !module.href) {
    return (
      <div aria-disabled="true" title={`${module.label} — coming soon`}>
        {content}
      </div>
    );
  }

  return (
    <Link
      to={module.href}
      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/40 rounded-2xl"
      aria-current={isActive ? "page" : undefined}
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

  return (
    <header className="relative shrink-0 border-b border-light-border bg-light-bg-page/95 backdrop-blur-sm dark:border-dark-border dark:bg-dark-bg-page/95">
      <div className="flex items-center gap-2 px-3 py-3 sm:px-4">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open conversations menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-light-border bg-light-bg-card text-light-text-primary transition-all duration-200 hover:border-primary-accent/40 hover:bg-light-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/40 lg:hidden dark:border-dark-border dark:bg-dark-bg-card dark:text-dark-text-primary dark:hover:bg-dark-hover"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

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

        <nav
          aria-label="NeuroDocs AI modules"
          className="hidden min-w-0 flex-1 items-center justify-center gap-3 lg:flex"
        >
          {MODULES.map((module) => (
            <ModuleIcon
              key={module.id}
              module={module}
              isActive={module.id === "smart-qa" && isSmartQAActive}
              disabled={module.id !== "smart-qa"}
            />
          ))}
        </nav>

        <div className="flex-1 lg:hidden" />

        {showSourcesButton && (
          <button
            type="button"
            onClick={onOpenSources}
            aria-label="Open sources panel"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-light-border bg-light-bg-card px-3 text-sm font-medium text-light-text-primary transition-all duration-200 hover:border-primary-accent/40 hover:bg-light-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-accent/40 xl:hidden dark:border-dark-border dark:bg-dark-bg-card dark:text-dark-text-primary dark:hover:bg-dark-hover"
          >
            <PanelRightOpen size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Sources</span>
          </button>
        )}
      </div>

      {isModulesOpen && (
        <div className="border-t border-light-border px-3 py-3 lg:hidden dark:border-dark-border">
          <nav
            aria-label="NeuroDocs AI modules"
            className="flex items-center justify-center gap-3"
          >
            {MODULES.map((module) => (
              <ModuleIcon
                key={module.id}
                module={module}
                isActive={module.id === "smart-qa" && isSmartQAActive}
                disabled={module.id !== "smart-qa"}
                compact
              />
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
