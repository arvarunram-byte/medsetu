"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logActivity } from "@/lib/activity";
import { requireStaff } from "@/lib/auth";
import type { CaseStage, CaseStatus, VisaStatus, LeadStatus } from "@/lib/types";

async function actor() {
  const user = await requireStaff();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  return { user, supabase, authId: auth.user?.id ?? null };
}

function revalidateCase(caseId: string) {
  revalidatePath("/ops");
  revalidatePath("/ops/cases");
  revalidatePath(`/ops/cases/${caseId}`);
}

export async function updateLeadStatus(formData: FormData) {
  const { supabase } = await actor();
  const leadId = String(formData.get("lead_id") ?? "");
  const status = String(formData.get("status") ?? "") as LeadStatus;
  if (!leadId || !status) return;

  await supabase.from("leads").update({ status }).eq("id", leadId);
  await logActivity(null, null, `lead_status_${status}`, { lead_id: leadId });
  revalidatePath("/ops/leads");
}

export async function convertLeadToCase(formData: FormData) {
  const { supabase, authId } = await actor();
  const leadId = String(formData.get("lead_id") ?? "");
  if (!leadId) return;

  const { data: lead } = await supabase
    .from("leads")
    .select("id, email, full_name, treatment_id, country")
    .eq("id", leadId)
    .maybeSingle();
  if (!lead) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", lead.email)
    .maybeSingle();

  if (!profile) {
    redirect("/ops/leads?error=No+patient+account+with+this+email.+Ask+them+to+sign+up+first,+then+convert.");
  }

  const { data: patient } = await supabase
    .from("patients")
    .select("id")
    .eq("profile_id", profile.id)
    .maybeSingle();

  const { data: caseRow, error } = await supabase
    .from("cases")
    .insert({
      patient_id: patient!.id,
      treatment_id: lead.treatment_id,
      coordinator_id: authId,
      stage: "enquiry",
    })
    .select("id, case_number")
    .single();

  if (error || !caseRow) {
    redirect("/ops/leads?error=Could+not+create+the+case.+Please+try+again.");
  }

  await supabase.from("leads").update({ status: "converted", case_id: caseRow.id }).eq("id", leadId);
  await logActivity(caseRow.id, authId, "case_created_from_lead", { lead_id: leadId });
  revalidatePath("/ops/leads");
  redirect(`/ops/cases/${caseRow.id}`);
}

export async function updateCaseStage(formData: FormData) {
  const { supabase, authId } = await actor();
  const caseId = String(formData.get("case_id") ?? "");
  const stage = String(formData.get("stage") ?? "") as CaseStage;
  if (!caseId || !stage) return;

  await supabase.from("cases").update({ stage }).eq("id", caseId);
  await logActivity(caseId, authId, "stage_moved", { stage });
  revalidateCase(caseId);
}

export async function updateCaseStatus(formData: FormData) {
  const { supabase, authId } = await actor();
  const caseId = String(formData.get("case_id") ?? "");
  const status = String(formData.get("status") ?? "") as CaseStatus;
  if (!caseId || !status) return;

  await supabase.from("cases").update({ status }).eq("id", caseId);
  await logActivity(caseId, authId, "status_changed", { status });
  revalidateCase(caseId);
}

export async function updateCaseMeta(formData: FormData) {
  const { supabase, authId } = await actor();
  const caseId = String(formData.get("case_id") ?? "");
  if (!caseId) return;

  const hospitalId = String(formData.get("hospital_id") ?? "") || null;
  const treatmentId = String(formData.get("treatment_id") ?? "") || null;
  const arrival = String(formData.get("expected_arrival") ?? "") || null;
  const nextAppt = String(formData.get("next_appointment_at") ?? "") || null;

  await supabase.from("cases").update({
    hospital_id: hospitalId,
    treatment_id: treatmentId,
    expected_arrival: arrival,
    next_appointment_at: nextAppt,
  }).eq("id", caseId);

  await logActivity(caseId, authId, "case_details_updated", {});
  revalidateCase(caseId);
}

export async function createQuote(formData: FormData) {
  const { supabase, authId } = await actor();
  const caseId = String(formData.get("case_id") ?? "");
  const hospitalId = String(formData.get("hospital_id") ?? "") || null;
  if (!caseId) return;

  const { data: quote } = await supabase
    .from("quotes")
    .insert({ case_id: caseId, hospital_id: hospitalId, total_inr: 0 })
    .select("id")
    .single();

  await logActivity(caseId, authId, "quote_created", { quote_id: quote?.id });
  revalidateCase(caseId);
}

export async function addQuoteItem(formData: FormData) {
  const { supabase, authId } = await actor();
  const quoteId = String(formData.get("quote_id") ?? "");
  const caseId = String(formData.get("case_id") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const amount = Number(formData.get("amount_inr") ?? 0);
  if (!quoteId || !caseId || !description || !Number.isFinite(amount)) return;

  await supabase.from("quote_items").insert({ quote_id: quoteId, description, amount_inr: Math.round(amount) });

  const { data: items } = await supabase.from("quote_items").select("amount_inr").eq("quote_id", quoteId);
  const total = (items ?? []).reduce((sum, i) => sum + i.amount_inr, 0);
  await supabase.from("quotes").update({ total_inr: total }).eq("id", quoteId);
  await supabase.from("cases").update({ quote_total_inr: total }).eq("id", caseId);

  await logActivity(caseId, authId, "quote_item_added", { description, amount_inr: Math.round(amount) });
  revalidateCase(caseId);
}

export async function markQuoteFinal(formData: FormData) {
  const { supabase, authId } = await actor();
  const quoteId = String(formData.get("quote_id") ?? "");
  const caseId = String(formData.get("case_id") ?? "");
  if (!quoteId || !caseId) return;

  await supabase.from("quotes").update({ is_final: true }).eq("id", quoteId);
  await logActivity(caseId, authId, "quote_marked_final", {});
  revalidateCase(caseId);
}

export async function recordPayment(formData: FormData) {
  const { supabase, authId } = await actor();
  const caseId = String(formData.get("case_id") ?? "");
  const amount = Number(formData.get("amount_inr") ?? 0);
  const kind = String(formData.get("kind") ?? "coordination_fee");
  const status = String(formData.get("status") ?? "pending");
  const reference = String(formData.get("reference") ?? "") || null;
  if (!caseId || !Number.isFinite(amount) || amount <= 0) return;

  await supabase.from("payments").insert({
    case_id: caseId,
    amount_inr: Math.round(amount),
    kind,
    status,
    reference,
    paid_at: status === "paid" ? new Date().toISOString() : null,
  });

  await logActivity(caseId, authId, "payment_recorded", { amount_inr: Math.round(amount), kind, status });
  revalidateCase(caseId);
}

export async function updateVisa(formData: FormData) {
  const { supabase, authId } = await actor();
  const caseId = String(formData.get("case_id") ?? "");
  const status = String(formData.get("status") ?? "") as VisaStatus;
  const applicationRef = String(formData.get("application_ref") ?? "") || null;
  const notes = String(formData.get("notes") ?? "") || null;
  if (!caseId || !status) return;

  const { data: existing } = await supabase.from("visas").select("id").eq("case_id", caseId).maybeSingle();
  if (existing) {
    await supabase.from("visas").update({ status, application_ref: applicationRef, notes, updated_at: new Date().toISOString() }).eq("id", existing.id);
  } else {
    await supabase.from("visas").insert({ case_id: caseId, status, application_ref: applicationRef, notes });
  }

  await logActivity(caseId, authId, "visa_updated", { status });
  revalidateCase(caseId);
}

export async function scheduleAppointment(formData: FormData) {
  const { supabase, authId } = await actor();
  const caseId = String(formData.get("case_id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const doctorName = String(formData.get("doctor_name") ?? "") || null;
  const scheduledAt = String(formData.get("scheduled_at") ?? "");
  const mode = String(formData.get("mode") ?? "video");
  if (!caseId || !title || !scheduledAt) return;

  await supabase.from("appointments").insert({
    case_id: caseId,
    title,
    doctor_name: doctorName,
    scheduled_at: scheduledAt,
    mode,
  });

  await supabase.from("cases").update({ next_appointment_at: scheduledAt }).eq("id", caseId);
  await logActivity(caseId, authId, "appointment_scheduled", { title, scheduled_at: scheduledAt });
  revalidateCase(caseId);
}

export async function verifyDocument(formData: FormData) {
  const { supabase, authId } = await actor();
  const documentId = String(formData.get("document_id") ?? "");
  const caseId = String(formData.get("case_id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!documentId || !caseId || !["verified", "rejected"].includes(decision)) return;

  await supabase.from("documents").update({
    status: decision,
    verified_by: authId,
    verified_at: new Date().toISOString(),
  }).eq("id", documentId);

  await logActivity(caseId, authId, `document_${decision}`, { document_id: documentId });
  revalidateCase(caseId);
}

export async function postStaffMessage(formData: FormData) {
  const { supabase, authId } = await actor();
  const caseId = String(formData.get("case_id") ?? "");
  const body = String(formData.get("body") ?? "").trim().slice(0, 4000);
  const internal = formData.get("is_internal") === "on";
  if (!caseId || !body) return;

  await supabase.from("messages").insert({
    case_id: caseId,
    sender_id: authId,
    body,
    is_internal: internal,
  });

  await logActivity(caseId, authId, internal ? "internal_note_posted" : "message_posted", { by: "staff" });
  revalidateCase(caseId);
}

export async function addHospital(formData: FormData) {
  const { supabase } = await actor();
  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const accreditations = String(formData.get("accreditations") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!name || !city) return;

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  await supabase.from("hospitals").insert({
    slug: `${slug}-${Date.now().toString(36).slice(-4)}`,
    name,
    city,
    accreditations,
  });
  revalidatePath("/ops/hospitals");
  revalidatePath("/hospitals");
}
