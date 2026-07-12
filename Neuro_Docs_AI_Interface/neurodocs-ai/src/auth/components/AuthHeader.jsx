import ProjectBranding from "./ProjectBranding";

export default function AuthHeader({
  eyebrow,
  title = "Welcome back",
}) {
  return (
    <div className="mb-8 space-y-4 text-center">
      <ProjectBranding />

      <div className="space-y-2">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-accent">
            {eyebrow}
          </p>
        )}
        <h2 className="text-xl font-semibold text-light-text-primary dark:text-dark-text-primary sm:text-2xl">
          {title}
        </h2>
        
      </div>
    </div>
  );
}
