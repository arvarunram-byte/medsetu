import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type SessionUser = {
  id: string;
  email: string;
  role: "patient" | "staff" | "admin";
  fullName: string;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", data.user.id)
    .single();

  if (!profile) return null;

  return {
    id: data.user.id,
    email: profile.email,
    role: profile.role,
    fullName: profile.full_name,
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireStaff(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "staff" && user.role !== "admin") redirect("/portal");
  return user;
}

export async function requirePatient(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "patient") redirect("/ops");
  return user;
}

export async function isStaffUser(): Promise<boolean> {
  const user = await getSessionUser();
  return user?.role === "staff" || user?.role === "admin";
}
