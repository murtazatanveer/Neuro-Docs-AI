export default function AuthInput({ icon: Icon, type = "text", ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light pointer-events-none" />
      )}
      <input
        type={type}
        {...props}
        className="w-full pl-10 pr-3.5 py-3 rounded bg-input border border-border-input text-sm text-text-primary placeholder:text-text-light focus:border-primary focus:outline-none transition"
      />
    </div>
  );
}
