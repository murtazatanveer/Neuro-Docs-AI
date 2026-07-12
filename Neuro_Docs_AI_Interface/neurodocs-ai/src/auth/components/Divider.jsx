export default function Divider({ label = "or" }) {
  return (
    <div className="relative my-6">
      <div
        className="absolute inset-0 flex items-center"
        aria-hidden="true"
      >
        <div className="w-full border-t border-light-border dark:border-dark-border" />
      </div>
      <div className="relative flex justify-center text-xs uppercase tracking-wide">
        <span className="bg-light-bg-page px-3 text-light-text-tertiary dark:bg-dark-bg-page dark:text-dark-text-tertiary">
          {label}
        </span>
      </div>
    </div>
  );
}
