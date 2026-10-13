export default function AuthInput({ icon: Icon, type = "text", ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light pointer-events-none" />
      )}
      <input
        type={type}
        {...props}
        className="w-full pl-11 pr-4 py-2.5 rounded-lg bg-input border border-border-default text-sm text-text-primary placeholder:text-text-light focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-primary-fade transition"
      />
    </div>
  );
}
