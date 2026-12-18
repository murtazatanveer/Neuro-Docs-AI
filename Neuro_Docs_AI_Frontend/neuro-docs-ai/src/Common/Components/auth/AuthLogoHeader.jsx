import logoLight from "../../../assets/logo.png";
import logoDark2 from "../../../assets/logo-dark-2.png";
import { useThemeStore } from "../../../Configuration/themeStore";

export default function AuthLogoHeader() {
  const theme = useThemeStore((s) => s.theme);
  const src = theme === "dark" ? logoDark2 : logoLight;

  return (
    <div className="flex justify-center mb-5">
      <img
        src={src}
        alt="Neuro Docs AI"
        width={80}
        height={80}
        className="h-20 w-20 object-contain rounded-xl"
      />
    </div>
  );
}
