import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/status-badge";
import { formatDateTime, formatINRExact, formatBytes, formatDate } from "@/lib/format";
import { STAGES, STAGE_LABELS, VISA_LABELS, type CaseStage, type VisaStatus } from "@/lib/types";
import {
  updateCaseStage, updateCaseStatus, updateCaseMeta, createQuote, addQuoteItem,
  markQuoteFinal, recordPayment, updateVisa, scheduleAppointment, verifyDocument,
  postStaffMessage,
} from "@/app/actions/ops";

export const dynamic = "force-dynamic";

export default async function CaseWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: raw } = await supabase
    .from("cases")
    .select(`
      *,
      hospitals ( id, name, city ),
      treatments ( id, name ),
      patients ( id, country, profiles ( full_name, email, phone ) ),
      visas ( status, application_ref, notes )
    `)
    .eq("id", id)
    .maybeSingle();

  if (!raw) notFound();
  const c = raw as unknown as CaseRecord;

  const [quotesRes, docsRes, apptsRes, paysRes, msgsRes, hospitalsRes, treatmentsRes] = await Promise.all([
    supabase.from("quotes").select("*, quote_items (*)").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("documents").select("*").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("appointments").select("*").eq("case_id", id).order("scheduled_at", { ascending: false }),
    supabase.from("payments").select("*").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("messages").select("*, profiles ( full_name )").eq("case_id", id).order("created_at", { ascending: true }),
    supabase.from("hospitals").select("id, name, city").order("name"),
    supabase.from("treatments").select("id, name").order("name"),
  ]);

  const latestQuote = quotesRes.data?.[0] ?? null;

  return (
    <>
      <div className="card card-lg">
        <div className="row">
          <div>
            <span className="badge tone-teal">{c.case_number}</span>
            <h2 style={{ margin: "12px 0 4px" }}>
              {c.patients?.profiles?.full_name ?? "Patient"} · {c.treatments?.name ?? "treatment TBC"}
            </h2>
            <p className="muted small" style={{ margin: 0 }}>
              {c.patients?.profiles?.email}
              {c.patients?.profiles?.phone ? ` · ${c.patients.profiles.phone}` : ""}
              {c.patients?.country ? ` · ${c.patients.country}` : ""}
            </p>
          </div>
          <StatusBadge status={c.status} />
        </div>
      </div>

      <section className="section-tight grid grid-2">
        <div className="card">
          <h3>Stage</h3>
          <p className="muted small">Currently: <strong>{STAGE_LABELS[c.stage as CaseStage]}</strong></p>
          <div className="inline-form">
            {STAGES.map((s, i) => (
              <form key={s} action={updateCaseStage}>
                <input type="hidden" name="case_id" value={c.id} />
                <input type="hidden" name="stage" value={s} />
                <button className={`btn btn-sm ${i === STAGES.indexOf(c.stage as CaseStage) ? "btn-primary" : "btn-secondary"}`} type="submit">
                  {i + 1}. {STAGE_LABELS[s]}
                </button>
              </form>
            ))}
          </div>
          <hr className="divider" />
          <h3>Status</h3>
          <div className="inline-form">
            {["open", "on_hold", "completed", "cancelled"].map((s) => (
              <form key={s} action={updateCaseStatus}>
                <input type="hidden" name="case_id" value={c.id} />
                <input type="hidden" name="status" value={s} />
                <button className={`btn btn-sm ${s === c.status ? "btn-primary" : "btn-secondary"}`} type="submit">
                  {s.replace("_", " ")}
                </button>
              </form>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Case details</h3>
          <form action={updateCaseMeta}>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="field">
              <label htmlFor="meta-hospital">Hospital</label>
              <select id="meta-hospital" name="hospital_id" defaultValue={c.hospital_id ?? ""}>
                <option value="">Not selected</option>
                {(hospitalsRes.data ?? []).map((h) => (
                  <option key={h.id} value={h.id}>{h.name} · {h.city}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="meta-treatment">Treatment</label>
              <select id="meta-treatment" name="treatment_id" defaultValue={c.treatment_id ?? ""}>
                <option value="">Not selected</option>
                {(treatmentsRes.data ?? []).map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="meta-arrival">Expected arrival</label>
                <input id="meta-arrival" name="expected_arrival" type="date" defaultValue={c.expected_arrival ?? ""} />
              </div>
              <div className="field">
                <label htmlFor="meta-appt">Next appointment</label>
                <input id="meta-appt" name="next_appointment_at" type="datetime-local" defaultValue={toLocalInput(c.next_appointment_at)} />
              </div>
            </div>
            <button className="btn btn-primary btn-sm" type="submit">Save details</button>
          </form>
        </div>
      </section>

      <section className="section-tight">
        <h3>Itemised quote</h3>
        {latestQuote ? (
          <div className="card">
            <div className="row">
              <p className="small" style={{ margin: 0 }}>
                Quote of {formatDate(latestQuote.created_at)} ·{" "}
                <span className={`badge ${latestQuote.is_final ? "tone-ok" : "tone-warn"}`}>
                  {latestQuote.is_final ? "Final" : "Draft"}
                </span>{" "}
                <span className="tabular"><strong>{formatINRExact(latestQuote.total_inr)}</strong></span>
              </p>
              {!latestQuote.is_final && (
                <form action={markQuoteFinal}>
                  <input type="hidden" name="quote_id" value={latestQuote.id} />
                  <input type="hidden" name="case_id" value={c.id} />
                  <button className="btn btn-secondary btn-sm" type="submit">Mark final</button>
                </form>
              )}
            </div>
            <table style={{ marginTop: 12 }}>
              <tbody>
                {(latestQuote.quote_items ?? []).map((item: { id: string; description: string; amount_inr: number }) => (
                  <tr key={item.id}>
                    <td>{item.description}</td>
                    <td className="num tabular">{formatINRExact(item.amount_inr)}</td>
                  </tr>
                ))}
                {!latestQuote.quote_items?.length && (
                  <tr><td colSpan={2} className="muted">No items yet.</td></tr>
                )}
              </tbody>
            </table>
            <form action={addQuoteItem} className="inline-form" style={{ marginTop: 12 }}>
              <input type="hidden" name="quote_id" value={latestQuote.id} />
              <input type="hidden" name="case_id" value={c.id} />
              <div className="field">
                <label htmlFor="qi-desc">Item</label>
                <input id="qi-desc" name="description" required placeholder="e.g. Surgery package" />
              </div>
              <div className="field">
                <label htmlFor="qi-amount">Amount (₹)</label>
                <input id="qi-amount" name="amount_inr" type="number" min={1} required />
              </div>
              <button className="btn btn-primary btn-sm" type="submit">Add item</button>
            </form>
          </div>
        ) : (
          <form action={createQuote} className="card inline-form">
            <input type="hidden" name="case_id" value={c.id} />
            <input type="hidden" name="hospital_id" value={c.hospital_id ?? ""} />
            <p className="muted small" style={{ margin: 0 }}>No quote yet. Build the first one:</p>
            <button className="btn btn-primary btn-sm" type="submit">Create quote</button>
          </form>
        )}
      </section>

      <section className="section-tight grid grid-2">
        <div className="card">
          <h3>Medical visa</h3>
          <p className="small">Current: <StatusBadge status={c.visas?.status ?? "not_started"} /></p>
          <form action={updateVisa}>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="field">
              <label htmlFor="visa-status">Status</label>
              <select id="visa-status" name="status" defaultValue={c.visas?.status ?? "not_started"}>
                {Object.entries(VISA_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="visa-ref">Application reference</label>
              <input id="visa-ref" name="application_ref" defaultValue={c.visas?.application_ref ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="visa-notes">Notes</label>
              <textarea id="visa-notes" name="notes" defaultValue={c.visas?.notes ?? ""} style={{ minHeight: 70 }} />
            </div>
            <button className="btn btn-primary btn-sm" type="submit">Update visa</button>
          </form>
        </div>

        <div className="card">
          <h3>Payments</h3>
          <table>
            <tbody>
              {(paysRes.data ?? []).map((p) => (
                <tr key={p.id}>
                  <td className="small">{p.kind.replace("_", " ")} · {formatINRExact(p.amount_inr)}</td>
                  <td><StatusBadge status={p.status} /></td>
                </tr>
              ))}
              {!paysRes.data?.length && <tr><td className="muted small">No payments recorded.</td></tr>}
            </tbody>
          </table>
          <form action={recordPayment} className="inline-form" style={{ marginTop: 12 }}>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="field">
              <label htmlFor="pay-amount">Amount (₹)</label>
              <input id="pay-amount" name="amount_inr" type="number" min={1} required />
            </div>
            <div className="field">
              <label htmlFor="pay-kind">Kind</label>
              <select id="pay-kind" name="kind">
                <option value="coordination_fee">Coordination fee</option>
                <option value="hospital_advance">Hospital advance</option>
                <option value="travel">Travel</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="pay-status">Status</label>
              <select id="pay-status" name="status">
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="pay-ref">Reference</label>
              <input id="pay-ref" name="reference" />
            </div>
            <button className="btn btn-primary btn-sm" type="submit">Record</button>
          </form>
        </div>
      </section>

      <section className="section-tight grid grid-2">
        <div className="card">
          <h3>Appointments</h3>
          <table>
            <tbody>
              {(apptsRes.data ?? []).map((a) => (
                <tr key={a.id}>
                  <td className="small">
                    <strong>{a.title}</strong>
                    {a.doctor_name ? ` · ${a.doctor_name}` : ""}
                    <br />
                    <span className="muted tabular">{formatDateTime(a.scheduled_at)} · {a.mode === "in_person" ? "In person" : "Video"}</span>
                  </td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))}
              {!apptsRes.data?.length && <tr><td className="muted small">Nothing scheduled.</td></tr>}
            </tbody>
          </table>
          <form action={scheduleAppointment} className="inline-form" style={{ marginTop: 12 }}>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="field">
              <label htmlFor="appt-title">Title</label>
              <input id="appt-title" name="title" required placeholder="Doctor consult" />
            </div>
            <div className="field">
              <label htmlFor="appt-doctor">Doctor</label>
              <input id="appt-doctor" name="doctor_name" />
            </div>
            <div className="field">
              <label htmlFor="appt-at">When</label>
              <input id="appt-at" name="scheduled_at" type="datetime-local" required />
            </div>
            <div className="field">
              <label htmlFor="appt-mode">Mode</label>
              <select id="appt-mode" name="mode">
                <option value="video">Video</option>
                <option value="in_person">In person</option>
              </select>
            </div>
            <button className="btn btn-primary btn-sm" type="submit">Schedule</button>
          </form>
        </div>

        <div className="card">
          <h3>Documents</h3>
          <table>
            <tbody>
              {(docsRes.data ?? []).map((d) => (
                <tr key={d.id}>
                  <td className="small">
                    {d.file_name}
                    <br />
                    <span className="muted">{d.category.replace("_", " ")} · {formatBytes(d.size_bytes)}</span>
                  </td>
                  <td><StatusBadge status={d.status} /></td>
                  <td>
                    {d.status === "pending" && (
                      <div className="inline-form">
                        <form action={verifyDocument}>
                          <input type="hidden" name="document_id" value={d.id} />
                          <input type="hidden" name="case_id" value={c.id} />
                          <input type="hidden" name="decision" value="verified" />
                          <button className="btn btn-primary btn-sm" type="submit">Verify</button>
                        </form>
                        <form action={verifyDocument}>
                          <input type="hidden" name="document_id" value={d.id} />
                          <input type="hidden" name="case_id" value={c.id} />
                          <input type="hidden" name="decision" value="rejected" />
                          <button className="btn btn-secondary btn-sm" type="submit">Reject</button>
                        </form>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {!docsRes.data?.length && <tr><td className="muted small">No documents uploaded.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section-tight">
        <div className="card">
          <h3>Message thread & internal notes</h3>
          <div className="stack-sm">
            {(msgsRes.data ?? []).map((m) => (
              <div key={m.id} className="card" style={{ padding: 16, background: m.is_internal ? "#fdf6ec" : undefined }}>
                <div className="row small">
                  <strong>
                    {m.profiles?.full_name ?? "Staff"}
                    {m.is_internal ? " · internal note" : ""}
                  </strong>
                  <span className="muted tabular">{formatDateTime(m.created_at)}</span>
                </div>
                <p style={{ margin: "8px 0 0", whiteSpace: "pre-wrap" }}>{m.body}</p>
              </div>
            ))}
            {!msgsRes.data?.length && <p className="muted small">No messages yet.</p>}
          </div>
          <form action={postStaffMessage} style={{ marginTop: 16 }}>
            <input type="hidden" name="case_id" value={c.id} />
            <div className="field">
              <label htmlFor="ops-msg">Message</label>
              <textarea id="ops-msg" name="body" required maxLength={4000} placeholder="Reply to the patient, or leave an internal note…" />
            </div>
            <label className="small" style={{ fontWeight: 400 }}>
              <input type="checkbox" name="is_internal" style={{ width: "auto", marginRight: 8 }} />
              Internal note (hidden from the patient)
            </label>
            <div>
              <button className="btn btn-primary btn-sm" type="submit">Post</button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}

function toLocalInput(value: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

type CaseRecord = {
  id: string;
  case_number: string;
  stage: string;
  status: string;
  hospital_id: string | null;
  treatment_id: string | null;
  expected_arrival: string | null;
  next_appointment_at: string | null;
  quote_total_inr: number;
  hospitals: { id: string; name: string; city: string } | null;
  treatments: { id: string; name: string } | null;
  patients: {
    id: string;
    country: string | null;
    profiles: { full_name: string; email: string; phone: string | null } | null;
  } | null;
  visas: { status: VisaStatus; application_ref: string | null; notes: string | null } | null;
};
