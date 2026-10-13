import AuthIllustration from "./AuthIllustration";

export default function AuthLayout({
  children,
  illustration,
  illustrationPosition = "right",
}) {
  const isLeft = illustrationPosition === "left";

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-bg">
      {isLeft && <AuthIllustration src={illustration} />}

      <div className="flex-1 h-full flex items-center justify-center px-6 py-6 bg-bg">
        <div className="w-full max-w-[400px] px-6">{children}</div>
      </div>

      {!isLeft && <AuthIllustration src={illustration} />}
    </div>
  );
}
