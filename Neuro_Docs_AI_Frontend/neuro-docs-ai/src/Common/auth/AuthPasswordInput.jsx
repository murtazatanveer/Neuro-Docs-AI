import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

export default function AuthPasswordInput({ value, onChange, ...props }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light pointer-events-none" />

      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        {...props}
        className="w-full pl-11 pr-12 py-2.5 rounded-lg bg-input border border-border-default text-sm text-text-primary placeholder:text-text-light focus:border-border-focused focus:outline-none focus:ring-2 focus:ring-primary-fade transition"
      />

      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-text-light hover:text-text-secondary transition-colors"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}
