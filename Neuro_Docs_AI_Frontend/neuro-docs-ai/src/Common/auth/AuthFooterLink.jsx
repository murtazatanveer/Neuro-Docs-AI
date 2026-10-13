import { Link } from "react-router-dom";

export default function AuthFooterLink({ text, linkText, to }) {
  return (
    <p className="mt-2 text-center text-xs text-text-secondary">
      {text}{" "}
      <Link
        to={to}
        className="text-primary font-medium hover:text-primary-dark hover:underline"
      >
        {linkText}
      </Link>
    </p>
  );
}
