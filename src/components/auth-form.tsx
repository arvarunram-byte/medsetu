"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/app/actions/auth";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const action = mode === "login" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction}>
      {mode === "signup" && (
        <div className="field">
          <label htmlFor="auth-name">Full name</label>
          <input id="auth-name" name="full_name" required maxLength={120} />
        </div>
      )}
      <div className="field">
        <label htmlFor="auth-email">Email</label>
        <input id="auth-email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="auth-password">Password</label>
        <input
          id="auth-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </div>
      {state && !state.ok && (
        <p className="notice notice-error" role="alert">{state.message}</p>
      )}
      {state && state.ok && (
        <p className="notice notice-ok" role="status">{state.message}</p>
      )}
      <button className="btn btn-primary" type="submit" disabled={pending} style={{ width: "100%" }}>
        {pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
      </button>
      <p className="small muted" style={{ marginTop: 16 }}>
        {mode === "login" ? (
          <>New to MedSetu? <Link href="/signup">Create an account</Link></>
        ) : (
          <>Already have an account? <Link href="/login">Sign in</Link></>
        )}
      </p>
    </form>
  );
}
