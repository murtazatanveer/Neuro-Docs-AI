import logo from "../../assets/Logo.png";

export default function AuthLogoHeader() {
  return (
    <div className="flex justify-center mb-3">
      <img
        src={logo}
        alt="NeuroDocs AI"
        className="w-[50%] h-auto object-contain"
      />
    </div>
  );
}
