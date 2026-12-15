import { getPortalCase } from "@/lib/portal";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/format";
import { VISA_LABELS, type VisaStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Visa" };

const STEPS: { status: VisaStatus; label: string; help: string }[] = [
  { status: "not_started", label: "Not started", help: "Confirm your hospital first — the visa invitation letter comes from the hospital." },
  { status: "documents_pending", label: "Documents pending", help: "Your coordinator will list exactly which documents to upload under Documents." },
  { status: "applied", label: "Applied", help: "Your application is with the Indian mission in your country. Typical processing takes 3–7 working days." },
  { status: "approved", label: "Approved", help: "Keep the approval printout with your passport when you travel." },
];

export default async function PortalVisaPage() {
  const portal = await getPortalCase();
  if (!portal) {
    return (
      <div className="card card-lg">
        <h2>Medical visa</h2>
        <p className="muted">Once your case begins, visa tracking appears here.</p>
      </div>
    );
  }

  const status = (portal.caseRow.visas?.status ?? "not_started") as VisaStatus;
  const currentIndex = STEPS.findIndex((s) => s.status === status);

  return (
    <div className="card card-lg">
      <div className="row">
        <h2 style={{ margin: 0 }}>Medical visa</h2>
        <StatusBadge status={status} label={VISA_LABELS[status]} />
      </div>
      <p className="muted small">
        Status as tracked by your coordinator. The visa decision rests entirely with
        the Indian mission in your country — MedSetu coordinates paperwork, not outcomes.
      </p>
      <ol className="timeline" style={{ marginTop: 20 }}>
        {STEPS.map((s, i) => (
          <li key={s.status} className={i < currentIndex ? "done" : i === currentIndex ? "current" : ""}>
            <strong>{s.label}</strong>
            <p className="muted small" style={{ margin: 0 }}>{s.help}</p>
          </li>
        ))}
      </ol>
      <p className="disclaimer">Last updated {formatDate(portal.caseRow.updated_at)}.</p>
    </div>
  );
}
