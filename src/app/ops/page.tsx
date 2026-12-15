import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatINRExact, formatDate } from "@/lib/format";
import { STAGE_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard" };

export default async function OpsDashboardPage() {
  const supabase = await createClient();

  const [openCases, newLeads, paid, pending, arrivals, recent] = await Promise.all([
    supabase.from("cases").select("id", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("payments").select("amount_inr").eq("status", "paid"),
    supabase.from("payments").select("amount_inr").eq("status", "pending"),
    supabase.from("cases").select("id, case_number, expected_arrival")
      .gte("expected_arrival", new Date().toISOString().slice(0, 10))
      .order("expected_arrival").limit(5),
    supabase.from("cases").select(`
      id, case_number, stage, status, quote_total_inr, expected_arrival,
      treatments ( name ), hospitals ( name )
    `).order("updated_at", { ascending: false }).limit(8),
  ]);

  const collected = (paid.data ?? []).reduce((s, p) => s + p.amount_inr, 0);
  const pendingAmt = (pending.data ?? []).reduce((s, p) => s + p.amount_inr, 0);

  return (
    <>
      <div className="grid grid-4">
        <div className="kpi">
          <div className="label">Open cases</div>
          <div className="value">{openCases.count ?? 0}</div>
        </div>
        <div className="kpi">
          <div className="label">New leads</div>
          <div className="value">{newLeads.count ?? 0}</div>
        </div>
        <div className="kpi">
          <div className="label">Collected</div>
          <div className="value">{formatINRExact(collected)}</div>
        </div>
        <div className="kpi">
          <div className="label">Pending</div>
          <div className="value">{formatINRExact(pendingAmt)}</div>
        </div>
      </div>

      <section className="section-tight">
        <h2 style={{ fontSize: "1.2rem" }}>Upcoming arrivals</h2>
        {(arrivals.data ?? []).length ? (
          <ul className="stack-sm" style={{ marginTop: 8 }}>
            {(arrivals.data ?? []).map((c) => (
              <li key={c.id}>
                <Link href={`/ops/cases/${c.id}`}><strong>{c.case_number}</strong></Link>{" "}
                <span className="muted small">arriving {formatDate(c.expected_arrival)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted small">No upcoming arrivals on the calendar.</p>
        )}
      </section>

      <section className="section-tight">
        <div className="row">
          <h2 style={{ fontSize: "1.2rem", margin: 0 }}>Recently updated cases</h2>
          <Link href="/ops/cases" className="small">All cases →</Link>
        </div>
        {(recent.data ?? []).length ? (
          <div className="card" style={{ marginTop: 12, overflowX: "auto" }}>
            <table>
              <thead>
                <tr><th>Case</th><th>Treatment</th><th>Hospital</th><th>Stage</th><th>Status</th><th className="num">Quote</th></tr>
              </thead>
              <tbody>
                {((recent.data ?? []) as unknown as RecentRow[]).map((c) => (
                  <tr key={c.id}>
                    <td><Link href={`/ops/cases/${c.id}`}><strong>{c.case_number}</strong></Link></td>
                    <td>{c.treatments?.name ?? "—"}</td>
                    <td>{c.hospitals?.name ?? "—"}</td>
                    <td>{STAGE_LABELS[c.stage]}</td>
                    <td><span className="badge tone-info">{c.status.replace("_", " ")}</span></td>
                    <td className="num tabular">{formatINRExact(c.quote_total_inr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted small">No cases yet. Convert a qualified lead to begin one.</p>
        )}
      </section>
    </>
  );
}

type RecentRow = {
  id: string;
  case_number: string;
  stage: keyof typeof STAGE_LABELS;
  status: string;
  quote_total_inr: number;
  treatments: { name: string } | null;
  hospitals: { name: string } | null;
};
