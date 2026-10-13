export default function AuthDivider({ text = "or continue with" }) {
  return (
    <div className="flex items-center gap-3 my-3">
      <div className="flex-1 h-px bg-border-default" />
      <span className="text-[11px] uppercase tracking-wider text-text-light">
        {text}
      </span>
      <div className="flex-1 h-px bg-border-default" />
    </div>
  );
}
