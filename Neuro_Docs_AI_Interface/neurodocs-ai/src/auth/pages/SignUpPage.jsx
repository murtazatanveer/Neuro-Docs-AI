import AuthGate from "../components/AuthGate";
import AuthLayout from "../components/AuthLayout";
import SignUpForm from "../forms/SignUpForm";

export default function SignUpPage() {
  return (
    <AuthGate>
      <AuthLayout>
        <SignUpForm />
      </AuthLayout>
    </AuthGate>
  );
}
