import { createClient } from "./supabase/server";

export async function logActivity(
  caseId: string | null,
  actorId: string | null,
  action: string,
  detail: Record<string, unknown> = {}
) {
  const supabase = await createClient();
  await supabase.from("activity_log").insert({
    case_id: caseId,
    actor_id: actorId,
    action,
    detail,
  });
}

export async function getClientIpHash(): Promise<string> {
  const { headers } = await import("next/headers");
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";
  const data = new TextEncoder().encode(`medsetu-enquiry:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
