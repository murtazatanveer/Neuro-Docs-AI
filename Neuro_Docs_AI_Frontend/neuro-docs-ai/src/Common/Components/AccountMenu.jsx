import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppLogo } from "./BrandMark";
import { NAV_ITEMS, isNavItemActive } from "../Utils/navigation";
import { useAuthStore } from "../../Configuration/authStore";
import { logOut } from "../../Configuration/authActions";
import { useThemeStore } from "../../Configuration/themeStore";

function getEmailInitials(email) {
  if (!email) return "U";
  const local = String(email).split("@")[0].trim();
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return local.slice(0, 2).toUpperCase() || "U";
}

function UserAvatar({ user, size = 36, className = "" }) {
  const [failedUrl, setFailedUrl] = useState("");
  const photoURL =
    user?.photoURL && failedUrl !== user.photoURL ? user.photoURL : "";
  const initials = getEmailInitials(user?.email);

  if (photoURL) {
    return (
      <img
        src={photoURL}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(photoURL)}
        className={`rounded-full object-cover shrink-0 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`rounded-full bg-house text-white font-mono text-xs font-bold leading-none flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {initials}
    </span>
  );
}

export default function AccountMenu({ className = "" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !loggingOut) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loggingOut]);

  const handleNavigate = (path) => {
    setOpen(false);
    if (location.pathname !== path) {
      navigate(path);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      await logOut();
      setOpen(false);
      navigate("/login", { replace: true });
    } catch {
      setLogoutError("Couldn't log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const email = user?.email || "Signed in user";

  return (
    <>
      {/* Top-right account icon trigger */}
      <button
        type="button"
        onClick={() => {
          setLogoutError("");
          setOpen(true);
        }}
        aria-label="Open account menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`w-9 h-9 rounded-full border border-border-default bg-card p-0.5 flex items-center justify-center hover:border-primary active:scale-[0.97] transition-[border-color,transform] duration-150 cursor-pointer ${className}`}
      >
        <UserAvatar user={user} size={32} />
      </button>

      {/* Blurred backdrop + OpenCode textual popup */}
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-overlay backdrop-blur-sm animate-fade-in font-mono"
          onClick={() => {
            if (!loggingOut) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Account"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto overscroll-contain rounded bg-card border border-border-default p-6 animate-scale-in"
          >
            {/* Close trigger */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => !loggingOut && setOpen(false)}
                disabled={loggingOut}
                className="px-2 py-1 rounded border border-border-default text-xs font-medium leading-none text-text-secondary hover:border-primary hover:text-text-primary active:scale-[0.97] transition-[border-color,color,transform] duration-150 disabled:opacity-50 cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* 1. Project logo + 2. Project name */}
            <div className="mt-2 flex flex-col items-center text-center">
              <AppLogo size={48} decorative darkVariant="card" />
              <div
                translate="no"
                className="mt-3 font-brand text-2xl font-normal leading-none text-text-primary"
              >
                Neuro Docs <span className="text-ai-yellow">AI</span>
              </div>
            </div>

            {/* 3. User email + profile image / email initials */}
            <div className="mt-6 flex items-center gap-3 rounded border border-border-default bg-bg px-3 py-2">
              <UserAvatar user={user} size={32} />
              <p className="min-w-0 flex-1 text-xs font-medium leading-normal text-text-primary truncate">
                {email}
              </p>
            </div>

            {/* 4. Navigation options for all three major screens */}
            <nav aria-label="Workspace screens" className="mt-6">
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = isNavItemActive(item.path, location.pathname);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.path)}
                      aria-current={isActive ? "page" : undefined}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded text-left text-sm font-medium leading-none border active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 cursor-pointer ${
                        isActive
                          ? "bg-primary text-white border-primary"
                          : "bg-transparent text-text-primary border-transparent hover:border-border-default hover:bg-bg"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      {isActive && (
                        <span className="text-xs font-normal leading-none opacity-80">
                          Current
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* 5. App theme options (Light / Dark) */}
            <div className="mt-6">
              <p className="text-xs font-medium leading-normal text-text-light mb-2">
                Theme
              </p>
              <div
                role="group"
                aria-label="App theme"
                className="grid grid-cols-2 gap-2"
              >
                {[
                  { id: "light", label: "Light" },
                  { id: "dark", label: "Dark" },
                ].map((opt) => {
                  const selected = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTheme(opt.id)}
                      aria-pressed={selected}
                      className={`px-3 py-2 rounded border text-xs font-medium leading-none active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 cursor-pointer ${
                        selected
                          ? "bg-primary text-white border-primary"
                          : "bg-transparent text-text-primary border-border-default hover:border-primary hover:text-brand"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {logoutError && (
              <p
                role="alert"
                aria-live="polite"
                className="mt-4 rounded border border-[#ef4444]/60 bg-[#991b1b] px-3 py-2 text-xs font-medium leading-normal text-white"
              >
                {logoutError}
              </p>
            )}

            {/* 6. Logout button */}
            <div className="mt-6 pt-4 border-t border-border-default">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full px-4 py-2 rounded border border-error/40 bg-transparent text-sm font-medium leading-none text-error hover:bg-error hover:text-white active:scale-[0.97] transition-[background-color,color,border-color,transform] duration-150 disabled:opacity-60 cursor-pointer"
              >
                {loggingOut ? "Logging out…" : "Log out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
