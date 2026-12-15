"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { ok: boolean; message: string };

export async function signIn(
  _prev: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { ok: false, message: "Enter your email and password." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.message.includes("Email not confirmed")) {
      return { ok: false, message: "Please confirm your email first — check your inbox for the confirmation link." };
    }
    return { ok: false, message: "That email and password did not match. Please try again." };
  }

  redirect(await destinationFor());
}

export async function signUp(
  _prev: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const supabase = await createClient();
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!fullName || !email || password.length < 8) {
    return { ok: false, message: "Please enter your name, email and a password of at least 8 characters." };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) {
    if (error.message.includes("already registered")) {
      return { ok: false, message: "An account with this email already exists. Please sign in instead." };
    }
    if (error.message.includes("Password")) {
      return { ok: false, message: "That password is too weak. Use at least 8 characters." };
    }
    return {
      ok: false,
      message: `We could not create the account (${error.message}). If you already have one, please sign in.`,
    };
  }

  if (!data.session) {
    return { ok: true, message: "Account created. Please confirm your email, then sign in." };
  }

  redirect("/portal");
}

async function destinationFor(): Promise<string> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return "/login";

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  return profile?.role === "staff" || profile?.role === "admin" ? "/ops" : "/portal";
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
