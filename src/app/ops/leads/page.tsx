import { createClient } from "@/lib/supabase/server";
import { updateLeadStatus, convertLeadToCase } from "@/app/actions/ops";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/format";
import { LEAD_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Leads" };

const STATUSES = Object.keys(LEAD_LABELS);

export default async function OpsLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: leads } = await supabase
    .from("leads")
    .select("*, treatments ( name )")
    .order("created_at", { ascending: false });

  return (
    <>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <h2 style={{ fontSize: "1.3rem" }}>Lead inbox</h2>
      <p className="muted small">
        Every website enquiry lands here. Update status as you work; convert to a
        case once the patient has an account and is ready to proceed.
      </p>

      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Received</th><th>Lead</th><th>Treatment</th><th>Message</th>
              <th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(leads ?? []).map((lead) => (
              <tr key={lead.id}>
                <td className="tabular small">{formatDate(lead.created_at)}</td>
                <td>
                  <strong>{lead.full_name}</strong>
                  <br />
                  <span className="muted small">{lead.email}{lead.phone ? ` · ${lead.phone}` : ""}</span>
                  {lead.country && <><br /><span className="muted small">{lead.country}</span></>}
                </td>
                <td className="small">{lead.treatments?.name ?? "—"}</td>
                <td className="small" style={{ maxWidth: 260 }}>{lead.message ?? "—"}</td>
                <td><StatusBadge status={lead.status} /></td>
                <td>
                  <form action={updateLeadStatus} className="inline-form" style={{ marginBottom: 8 }}>
                    <input type="hidden" name="lead_id" value={lead.id} />
                    <select name="status" defaultValue={lead.status} aria-label={`Status for ${lead.full_name}`}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{LEAD_LABELS[s as keyof typeof LEAD_LABELS]}</option>
                      ))}
                    </select>
                    <button className="btn btn-secondary btn-sm" type="submit">Set</button>
                  </form>
                  {lead.status !== "converted" && (
                    <form action={convertLeadToCase}>
                      <input type="hidden" name="lead_id" value={lead.id} />
                      <button className="btn btn-primary btn-sm" type="submit">Convert to case</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {!leads?.length && (
              <tr><td colSpan={6} className="muted">No leads yet. The website enquiry form creates them.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
