import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/status-badge";
import { formatINRExact, formatDate } from "@/lib/format";
import { STAGES, STAGE_LABELS, type CaseStage } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Cases" };

export default async function OpsCasesPage({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string; status?: string }>;
}) {
  const { stage, status } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("cases")
    .select(`
      id, case_number, stage, status, quote_total_inr, expected_arrival,
      hospitals ( name ), treatments ( name ),
      patients ( profiles ( full_name ), country ),
      visas ( status )
    `)
    .order("updated_at", { ascending: false });

  if (stage && STAGES.includes(stage as never)) query = query.eq("stage", stage);
  if (status) query = query.eq("status", status);

  const { data: cases } = await query;

  return (
    <>
      <h2 style={{ fontSize: "1.3rem" }}>Cases</h2>
      <form className="inline-form" style={{ marginBottom: 16 }}>
        <div className="field">
          <label htmlFor="f-stage">Stage</label>
          <select id="f-stage" name="stage" defaultValue={stage ?? ""}>
            <option value="">All stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>{STAGE_LABELS[s]}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-status">Status</label>
          <select id="f-status" name="status" defaultValue={status ?? ""}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="on_hold">On hold</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <button className="btn btn-secondary" type="submit">Filter</button>
      </form>

      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Case</th><th>Patient</th><th>Treatment</th><th>Hospital</th>
              <th>Stage</th><th>Visa</th><th className="num">Quote</th><th>Arrival</th>
            </tr>
          </thead>
          <tbody>
            {(cases ?? []).length > 0 &&
              ((cases ?? []) as unknown as CaseListRow[]).map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link href={`/ops/cases/${c.id}`}><strong>{c.case_number}</strong></Link>
                    <br />
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="small">
                    {c.patients?.profiles?.full_name ?? "—"}
                    {c.patients?.country && <><br /><span className="muted">{c.patients.country}</span></>}
                  </td>
                  <td className="small">{c.treatments?.name ?? "—"}</td>
                  <td className="small">{c.hospitals?.name ?? "—"}</td>
                  <td className="small">{STAGE_LABELS[c.stage as CaseStage]}</td>
                  <td><StatusBadge status={c.visas?.status ?? "not_started"} /></td>
                  <td className="num tabular">{formatINRExact(c.quote_total_inr)}</td>
                  <td className="small tabular">{formatDate(c.expected_arrival)}</td>
                </tr>
              ))}
            {!cases?.length && (
              <tr><td colSpan={8} className="muted">No cases match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

type CaseListRow = {
  id: string;
  case_number: string;
  stage: string;
  status: string;
  quote_total_inr: number;
  expected_arrival: string | null;
  hospitals: { name: string } | null;
  treatments: { name: string } | null;
  patients: { profiles: { full_name: string } | null; country: string | null } | null;
  visas: { status: string } | null;
};
