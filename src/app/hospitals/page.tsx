import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = { title: "Hospitals" };

export default async function HospitalsPage() {
  const supabase = await createClient();
  const { data: hospitals } = await supabase
    .from("hospitals")
    .select("*")
    .eq("is_active", true)
    .order("city");

  return (
    <div className="container">
      <div className="page-head">
        <p className="eyebrow">Hospital network</p>
        <h1>Accredited hospitals we coordinate with</h1>
        <p className="muted" style={{ maxWidth: "44em" }}>
          We work only with hospitals that hold JCI or NABH accreditation and have
          an international patient programme. MedSetu accepts no commission from
          hospitals, so our recommendation is not for sale.
        </p>
      </div>

      <div className="grid grid-2 section-tight">
        {(hospitals ?? []).map((h) => (
          <div key={h.id} className="card card-lg">
            <div className="row">
              <h3 style={{ margin: 0 }}>{h.name}</h3>
              <div className="stack-sm">
                {h.accreditations.map((a: string) => (
                  <span key={a} className="badge tone-teal">{a}</span>
                ))}
              </div>
            </div>
            <p className="muted small">{h.city}</p>
            <p className="small">{h.description}</p>
          </div>
        ))}
        {!hospitals?.length && (
          <p className="muted">Our partner list is being updated. Please enquire for current options.</p>
        )}
      </div>

      <p className="disclaimer">
        Hospital names shown are placeholders pending signed partnership
        agreements, and will be replaced with confirmed partners.
      </p>
    </div>
  );
}
