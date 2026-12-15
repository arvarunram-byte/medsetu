"use server";

import { createClient } from "@/lib/supabase/server";
import { logActivity } from "@/lib/activity";
import { redirect } from "next/navigation";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/webp",
]);

export async function uploadDocument(formData: FormData) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const caseId = String(formData.get("case_id") ?? "");
  const category = String(formData.get("category") ?? "medical_report");
  const file = formData.get("file");

  if (!(file instanceof File) || !caseId) {
    redirect("/portal/documents?error=Please+choose+a+file+to+upload");
  }

  if (!ALLOWED_MIME.has(file.type)) {
    redirect("/portal/documents?error=Only+PDF%2C+JPEG%2C+PNG%2C+HEIC+or+WebP+files+are+allowed");
  }
  if (file.size > MAX_BYTES) {
    redirect("/portal/documents?error=Files+must+be+10+MB+or+smaller");
  }

  const safeName = file.name.replace(/[^\w.\-() ]+/g, "_").slice(0, 120);
  const path = `${auth.user.id}/${caseId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("case-documents")
    .upload(path, file, { contentType: file.type });

  if (uploadError) {
    redirect("/portal/documents?error=Upload+failed.+Please+try+again");
  }

  const { error: dbError } = await supabase.from("documents").insert({
    case_id: caseId,
    uploaded_by: auth.user.id,
    storage_path: path,
    file_name: safeName,
    mime_type: file.type,
    size_bytes: file.size,
    category,
  });

  if (dbError) {
    redirect("/portal/documents?error=Upload+record+failed.+Please+try+again");
  }

  await logActivity(caseId, auth.user.id, "document_uploaded", { file: safeName });
  redirect("/portal/documents?ok=Document+uploaded");
}

export async function downloadDocument(formData: FormData) {
  const supabase = await createClient();
  const documentId = String(formData.get("document_id") ?? "");
  if (!documentId) return;

  const { data: doc } = await supabase
    .from("documents")
    .select("storage_path")
    .eq("id", documentId)
    .maybeSingle();
  if (!doc) return;

  const { data } = await supabase.storage
    .from("case-documents")
    .createSignedUrl(doc.storage_path, 60);

  if (data?.signedUrl) redirect(data.signedUrl);
}
