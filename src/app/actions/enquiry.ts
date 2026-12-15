"use server";

import { createClient } from "@/lib/supabase/server";
import { getClientIpHash } from "@/lib/activity";

export type EnquiryState = { ok: boolean; message: string };

export async function submitEnquiry(
  _prev: EnquiryState | null,
  formData: FormData
): Promise<EnquiryState> {
  const supabase = await createClient();

  const fullName = String(formData.get("full_name") ?? "");
  const email = String(formData.get("email") ?? "");
  const phone = String(formData.get("phone") ?? "");
  const country = String(formData.get("country") ?? "");
  const message = String(formData.get("message") ?? "");
  const treatmentId = String(formData.get("treatment_id") ?? "") || null;

  if (!fullName.trim() || !email.trim()) {
    return { ok: false, message: "Please share your name and email so we can reply." };
  }

  const ipHash = await getClientIpHash();

  const { error } = await supabase.rpc("submit_enquiry", {
    p_full_name: fullName,
    p_email: email,
    p_phone: phone,
    p_country: country,
    p_treatment_id: treatmentId,
    p_message: message,
    p_ip_hash: ipHash,
  });

  if (error) {
    return {
      ok: false,
      message:
        error.message.includes("Too many enquiries")
          ? "You have sent several enquiries in the last hour. Please try again a little later or write to hello@medsetu.example."
          : "We could not save your enquiry. Please check the details and try again.",
    };
  }

  return {
    ok: true,
    message:
      "Thank you. A MedSetu coordinator will write to you within one working day with the next steps.",
  };
}
