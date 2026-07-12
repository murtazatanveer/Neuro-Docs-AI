import { Link } from "react-router-dom";

export default function AuthNavLink({ prompt, linkText, to }) {
  return (
    <p className="mt-6 text-center text-sm text-light-text-secondary dark:text-dark-text-secondary">
      {prompt}{" "}
      <Link
        to={to}
        className="font-semibold text-primary-accent underline-offset-4 transition-colors duration-200 hover:text-primary-accent-hover hover:underline"
      >
        {linkText}
      </Link>
    </p>
  );
}
