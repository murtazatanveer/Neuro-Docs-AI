export default function AuthIllustration({ src }) {
  return (
    <div className="hidden lg:block flex-1 relative overflow-hidden bg-primary-dark">
      <img
        src={src}
        alt="NeuroDocs AI illustration"
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  );
}
