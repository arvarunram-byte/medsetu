"use server";

import { createClient } from "@/lib/supabase/server";
import { logActivity } from "@/lib/activity";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const { redirect } = await import("next/navigation");
  redirect("/");
}

export async function sendPortalMessage(formData: FormData) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;

  const caseId = String(formData.get("case_id") ?? "");
  const body = String(formData.get("body") ?? "").trim().slice(0, 4000);
  if (!caseId || !body) return;

  await supabase.from("messages").insert({
    case_id: caseId,
    sender_id: auth.user.id,
    body,
    is_internal: false,
  });

  await logActivity(caseId, auth.user.id, "message_posted", { by: "patient" });
}
