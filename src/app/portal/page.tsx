import { redirect } from "next/navigation";
import { getPortalCase } from "@/lib/portal";
import { StatusBadge } from "@/components/status-badge";
import { STAGES, STAGE_LABELS } from "@/lib/types";
import { formatDate, formatDateTime, formatINR, formatINRExact } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Case summary" };

export default async function PortalSummaryPage() {
  const portal = await getPortalCase();
  if (!portal) {
    return (
      <div className="card card-lg">
        <h2>No case yet</h2>
        <p className="muted">
          Your account is ready, but no case has been created for you yet. Once you
          enquire and a coordinator qualifies your journey, your case will appear here.
        </p>
      </div>
    );
  }

  const { caseRow } = portal;
  const stageIndex = STAGES.indexOf(caseRow.stage);

  return (
    <>
      <div className="card card-lg">
        <div className="row">
          <div>
            <span className="badge tone-teal">{caseRow.case_number}</span>
            <h2 style={{ margin: "12px 0 4px" }}>
              {caseRow.treatments?.name ?? "Treatment being finalised"}
            </h2>
            <p className="muted" style={{ margin: 0 }}>
              {caseRow.hospitals ? `${caseRow.hospitals.name}, ${caseRow.hospitals.city}` : "Hospital selection in progress"}
            </p>
          </div>
          <StatusBadge status={caseRow.status} />
        </div>

        <hr className="divider" />
        <div className="grid grid-4">
          <div>
            <div className="muted small">Quote total</div>
            <div className="tabular" style={{ fontWeight: 700 }}>{formatINR(caseRow.quote_total_inr || 0)}</div>
          </div>
          <div>
            <div className="muted small">Visa status</div>
            <div><StatusBadge status={caseRow.visas?.status ?? "not_started"} /></div>
          </div>
          <div>
            <div className="muted small">Expected arrival</div>
            <div className="tabular">{formatDate(caseRow.expected_arrival)}</div>
          </div>
          <div>
            <div className="muted small">Next appointment</div>
            <div className="tabular">{formatDateTime(caseRow.next_appointment_at)}</div>
          </div>
        </div>
      </div>

      <section className="section-tight">
        <h2 style={{ fontSize: "1.3rem" }}>Your journey</h2>
        <ol className="timeline" style={{ marginTop: 16 }}>
          {STAGES.map((stage, i) => (
            <li
              key={stage}
              className={i < stageIndex ? "done" : i === stageIndex ? "current" : ""}
            >
              <strong>{STAGE_LABELS[stage]}</strong>
              {i === stageIndex && (
                <span className="badge tone-warn" style={{ marginLeft: 10 }}>Now</span>
              )}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
