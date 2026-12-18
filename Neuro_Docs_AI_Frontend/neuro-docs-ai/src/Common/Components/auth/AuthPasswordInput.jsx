import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

export default function AuthPasswordInput({ value, onChange, ...props }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light pointer-events-none" />

      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        {...props}
        className="w-full pl-10 pr-11 py-3 rounded bg-input border border-border-input text-sm text-text-primary placeholder:text-text-light focus:border-primary focus:outline-none transition"
      />

      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-light hover:text-text-secondary transition-colors"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}
