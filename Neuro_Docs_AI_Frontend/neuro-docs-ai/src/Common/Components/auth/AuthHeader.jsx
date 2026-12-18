export default function AuthHeader({ label, title, subtitle }) {
  return (
    <div className="text-center mb-5">
      {label && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          {label}
        </p>
      )}

      <h1 className="mt-1.5 text-2xl leading-9 font-semibold text-brand">
        {title}
      </h1>

      {subtitle && (
        <p className="mt-1 text-sm leading-relaxed text-text-secondary">
          {subtitle}
        </p>
      )}
    </div>
  );
}
