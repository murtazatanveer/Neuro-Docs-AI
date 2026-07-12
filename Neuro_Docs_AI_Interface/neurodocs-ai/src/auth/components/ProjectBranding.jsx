import logoSrc from "../../Logo/Logo.jpeg";

export default function ProjectBranding() {
  return (
    <div className="flex flex-col items-center gap-4">
      {/* Logo Image - Border Removed */}
      <img
        src={logoSrc}
        alt="NeuroDocs AI logo"
        className="h-16 w-16 rounded-2xl object-cover shadow-md transition-all duration-300 hover:scale-105"
      />

      {/* Brand Name with AI Tag */}
      <div className="relative inline-flex items-center group">
        
        {/* Main Text */}
        <span className="text-3xl font-bold tracking-tight sm:text-4xl transition-all duration-300 group-hover:scale-105">
          <span className="text-light-text-primary dark:text-dark-text-primary transition-colors duration-300 group-hover:text-primary-accent">
            Neuro
          </span>
          <span className="text-primary-accent transition-all duration-300 group-hover:text-primary-accent-hover group-hover:drop-shadow-md">
            Docs
          </span>
        </span>

        {/* 🚀 Upgraded AI Tag with Beautiful Animations */}
        <span className="absolute -right-9 -top-3 flex items-center justify-center rounded-full bg-primary-accent px-2.5 py-1 text-[0.7rem] font-extrabold leading-none text-white shadow-sm ring-1 ring-primary-accent/50 dark:ring-white/20 transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:bg-primary-accent-hover group-hover:ring-2 group-hover:ring-primary-accent/80">
          AI
        </span>
      </div>
    </div>
  );
}