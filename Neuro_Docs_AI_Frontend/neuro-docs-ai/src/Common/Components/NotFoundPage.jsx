import { useNavigate } from "react-router-dom";
import BrandMark from "./BrandMark";
import { useAuthStore } from "../../Configuration/authStore";
import { isVerifiedUser } from "../../Configuration/authActions";

export default function NotFoundPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const homePath = isVerifiedUser(user) ? "/chats" : "/login";
  const homeLabel = isVerifiedUser(user) ? "Back to chats" : "Go to sign in";

  return (
    <main className="min-h-dvh w-full bg-bg flex items-center justify-center px-6 py-12 font-mono">
      <div className="w-full max-w-md rounded-xl border border-border-default bg-card shadow-card p-8 text-center animate-fade-up">
        <BrandMark
          stacked
          logoFirst
          logoSize={72}
          darkVariant="card"
          textClassName="text-3xl"
          className="justify-center"
        />

        <p className="mt-6 text-5xl font-bold leading-none text-brand tabular-nums">
          404
        </p>
        <h1 className="mt-3 text-lg font-bold leading-normal text-text-primary">
          Page not found
        </h1>
        <p className="mt-2 text-xs font-normal leading-normal text-text-secondary">
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-border-default bg-transparent text-xs font-medium leading-none text-text-primary hover:border-primary hover:text-brand active:scale-[0.97] transition-[border-color,color,transform] duration-150 cursor-pointer"
          >
            Go back
          </button>
          <button
            type="button"
            onClick={() => navigate(homePath, { replace: true })}
            className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dark text-white text-xs font-medium leading-none active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer"
          >
            {homeLabel}
          </button>
        </div>
      </div>
    </main>
  );
}
