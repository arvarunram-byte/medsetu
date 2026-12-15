import { getPortalCase } from "@/lib/portal";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/status-badge";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Appointments" };

export default async function PortalAppointmentsPage() {
  const portal = await getPortalCase();
  if (!portal) return <EmptyState />;

  const supabase = await createClient();
  const { data: appointments } = await supabase
    .from("appointments")
    .select("*")
    .eq("case_id", portal.caseRow.id)
    .order("scheduled_at", { ascending: false });

  return (
    <div className="card card-lg">
      <h2>Appointments</h2>
      {appointments?.length ? (
        <table>
          <thead>
            <tr><th>When</th><th>What</th><th>Doctor</th><th>Mode</th><th>Status</th></tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td className="tabular">{formatDateTime(a.scheduled_at)}</td>
                <td>{a.title}</td>
                <td>{a.doctor_name ?? "—"}</td>
                <td>{a.mode === "in_person" ? "In person" : "Video"}</td>
                <td><StatusBadge status={a.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="muted">No appointments scheduled yet. Your coordinator books these and they appear here automatically.</p>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card card-lg">
      <h2>Appointments</h2>
      <p className="muted">Once your case begins, appointments appear here.</p>
    </div>
  );
}
