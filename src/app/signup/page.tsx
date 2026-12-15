import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <div className="container narrow">
      <div className="page-head">
        <p className="eyebrow">Create account</p>
        <h1>Set up your patient account</h1>
        <p className="muted">
          An account lets you track your case, upload documents and message your
          coordinator. Enquiries are still welcome without one.
        </p>
      </div>
      <div className="card card-lg">
        <AuthForm mode="signup" />
      </div>
    </div>
  );
}
