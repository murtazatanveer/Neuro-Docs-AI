import AuthGate from "../components/AuthGate";
import AuthLayout from "../components/AuthLayout";
import LoginForm from "../forms/LoginForm";

export default function LoginPage() {
  return (
    <AuthGate>
      <AuthLayout>
        <LoginForm />
      </AuthLayout>
    </AuthGate>
  );
}
