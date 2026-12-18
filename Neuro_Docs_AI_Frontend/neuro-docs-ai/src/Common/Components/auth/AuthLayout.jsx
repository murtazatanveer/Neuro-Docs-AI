import AuthIllustration from "./AuthIllustration";

export default function AuthLayout({
  children,
  illustration,
  illustrationPosition = "right",
}) {
  const isLeft = illustrationPosition === "left";

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-bg font-mono">
      {isLeft && <AuthIllustration src={illustration} />}

      <div className="flex-1 h-full flex items-center justify-center px-6 py-6 bg-bg overflow-y-auto no-scrollbar">
        <div className="w-full max-w-[420px] rounded-xl border border-border-default bg-card shadow-card px-7 py-8">
          {children}
        </div>
      </div>

      {!isLeft && <AuthIllustration src={illustration} />}
    </div>
  );
}
