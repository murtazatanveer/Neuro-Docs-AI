export default function AuthHeader({ label, title, subtitle }) {
  return (
    <div className="text-center mb-4">
      {label && (
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
          {label}
        </p>
      )}

      <h1 className="mt-1.5 text-[20px] leading-[1.25] font-semibold tracking-[-0.01em] text-text-primary">
        {title}
      </h1>

      {subtitle && (
        <p className="mt-1 text-[12px] leading-relaxed text-text-light">
          {subtitle}
        </p>
      )}

      <div className="flex justify-center items-center gap-2 mt-3">
        <div className="w-8 h-px bg-border-default" />
        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
        <div className="w-8 h-px bg-border-default" />
      </div>
    </div>
  );
}
