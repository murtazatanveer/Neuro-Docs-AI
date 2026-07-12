export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-light-border bg-light-bg-card/60 px-6 py-10 text-center dark:border-dark-border dark:bg-dark-bg-card/60 ${className}`}
    >
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-accent/10 ring-1 ring-primary-accent/20">
          <Icon size={26} className="text-primary-accent" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-base font-semibold text-light-text-primary dark:text-dark-text-primary">
        {title}
      </h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-light-text-secondary dark:text-dark-text-secondary">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
