import { getPortalCase } from "@/lib/portal";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/status-badge";
import { formatINRExact, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Payments" };

const KIND_LABELS: Record<string, string> = {
  coordination_fee: "MedSetu coordination fee",
  hospital_advance: "Hospital advance",
  travel: "Travel",
  other: "Other",
};

export default async function PortalPaymentsPage() {
  const portal = await getPortalCase();
  if (!portal) return <EmptyState />;

  const supabase = await createClient();
  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .eq("case_id", portal.caseRow.id)
    .order("created_at", { ascending: false });

  const collected = (payments ?? [])
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount_inr, 0);
  const pending = (payments ?? [])
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + p.amount_inr, 0);

  return (
    <div className="card card-lg">
      <div className="row">
        <h2 style={{ margin: 0 }}>Payments</h2>
        <div className="row" style={{ gap: 24 }}>
          <span className="small">Collected: <strong className="tabular">{formatINRExact(collected)}</strong></span>
          <span className="small">Pending: <strong className="tabular">{formatINRExact(pending)}</strong></span>
        </div>
      </div>
      {payments?.length ? (
        <table style={{ marginTop: 16 }}>
          <thead>
            <tr><th>What</th><th>Amount</th><th>Status</th><th>Reference</th><th>Paid on</th></tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td>{KIND_LABELS[p.kind] ?? p.kind}</td>
                <td className="num tabular">{formatINRExact(p.amount_inr)}</td>
                <td><StatusBadge status={p.status} /></td>
                <td>{p.reference ?? "—"}</td>
                <td className="tabular">{formatDate(p.paid_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="muted" style={{ marginTop: 12 }}>No payments recorded yet. The ₹50,000 coordination fee is invoiced only after your hospital is confirmed.</p>
      )}
      <p className="disclaimer">
        Payments are read-only here. Your coordinator records them after confirmation;
        hospital bills are paid directly to the hospital, never through MedSetu.
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card card-lg">
      <h2>Payments</h2>
      <p className="muted">Once your case begins, payment records appear here.</p>
    </div>
  );
}
