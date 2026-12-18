import logoLight from "../../assets/logo.png";
import logoDark from "../../assets/logo-dark.png";
import logoDark2 from "../../assets/logo-dark-2.png";
import { useThemeStore } from "../../Configuration/themeStore";

export function AppLogo({
  size = 28,
  className = "",
  decorative = false,
  darkVariant = "default",
}) {
  const theme = useThemeStore((s) => s.theme);
  const darkSrc = darkVariant === "card" ? logoDark2 : logoDark;
  const src = theme === "dark" ? darkSrc : logoLight;

  return (
    <img
      src={src}
      alt={decorative ? "" : "Neuro Docs AI"}
      aria-hidden={decorative ? "true" : undefined}
      width={size}
      height={size}
      className={`object-contain shrink-0 rounded-md ${className}`}
    />
  );
}

export default function BrandMark({
  textClassName = "text-2xl",
  logoSize = 28,
  stacked = false,
  logoFirst = false,
  darkVariant = "default",
  className = "",
}) {
  const logoEl = (
    <AppLogo size={logoSize} decorative darkVariant={darkVariant} />
  );
  const textEl = (
    <span
      className={`font-brand font-normal leading-none text-text-primary ${textClassName}`}
    >
      Neuro Docs <span className="text-ai-yellow">AI</span>
    </span>
  );

  return (
    <div
      translate="no"
      className={`inline-flex items-center select-none ${
        stacked ? "flex-col gap-3" : "gap-3"
      } ${className}`}
    >
      {logoFirst ? (
        <>
          {logoEl}
          {textEl}
        </>
      ) : (
        <>
          {textEl}
          {logoEl}
        </>
      )}
    </div>
  );
}
