import { getPortalCase } from "@/lib/portal";
import { createClient } from "@/lib/supabase/server";
import { uploadDocument, downloadDocument } from "@/app/actions/documents";
import { StatusBadge } from "@/components/status-badge";
import { formatBytes, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Documents" };

export default async function PortalDocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { error, ok } = await searchParams;
  const portal = await getPortalCase();
  if (!portal) return <EmptyState />;

  const supabase = await createClient();
  const { data: documents } = await supabase
    .from("documents")
    .select("*")
    .eq("case_id", portal.caseRow.id)
    .order("created_at", { ascending: false });

  return (
    <>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {ok && <p className="notice notice-ok" role="status">{ok}</p>}

      <div className="card card-lg">
        <h2>Upload a document</h2>
        <p className="muted small">
          Reports, prescriptions, visa pages — PDF or photo, up to 10 MB. Your
          coordinator verifies each document. Download links expire after 60 seconds.
        </p>
        <form action={uploadDocument}>
          <input type="hidden" name="case_id" value={portal.caseRow.id} />
          <div className="inline-form">
            <div className="field">
              <label htmlFor="doc-category">Category</label>
              <select id="doc-category" name="category">
                <option value="medical_report">Medical report</option>
                <option value="identification">Identification</option>
                <option value="visa">Visa document</option>
                <option value="insurance">Insurance</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="doc-file">File</label>
              <input id="doc-file" name="file" type="file" required
                accept=".pdf,image/jpeg,image/png,image/heic,image/webp" />
            </div>
            <button className="btn btn-primary" type="submit">Upload</button>
          </div>
        </form>
      </div>

      <section className="section-tight">
        <h2 style={{ fontSize: "1.3rem" }}>Your documents</h2>
        {documents?.length ? (
          <div className="card">
            <table>
              <thead>
                <tr><th>File</th><th>Category</th><th>Uploaded</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {documents.map((d) => (
                  <tr key={d.id}>
                    <td>{d.file_name}<br /><span className="muted small">{formatBytes(d.size_bytes)}</span></td>
                    <td>{d.category.replace("_", " ")}</td>
                    <td>{formatDate(d.created_at)}</td>
                    <td><StatusBadge status={d.status} /></td>
                    <td>
                      <form action={downloadDocument}>
                        <input type="hidden" name="document_id" value={d.id} />
                        <button className="btn btn-secondary btn-sm" type="submit">Download</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">No documents yet.</p>
        )}
      </section>
    </>
  );
}

function EmptyState() {
  return (
    <div className="card card-lg">
      <h2>Documents</h2>
      <p className="muted">Once your case begins, you can upload reports here.</p>
    </div>
  );
}
