import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="container narrow">
      <div className="page-head">
        <p className="eyebrow">Sign in</p>
        <h1>Welcome back</h1>
        <p className="muted">Track your case, quotes, appointments and messages.</p>
      </div>
      <div className="card card-lg">
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
