import { createClient } from "@/lib/supabase/server";
import { addHospital } from "@/app/actions/ops";
import { formatINRExact } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Hospital network" };

export default async function OpsHospitalsPage() {
  const supabase = await createClient();
  const { data: hospitals } = await supabase
    .from("hospitals")
    .select("*, hospital_treatments ( price_inr, treatments ( name ) )")
    .order("city");

  return (
    <>
      <h2 style={{ fontSize: "1.3rem" }}>Hospital network</h2>
      <div className="grid grid-2 section-tight">
        {(hospitals ?? []).map((h) => (
          <div key={h.id} className="card">
            <div className="row">
              <h3 style={{ fontSize: "1.05rem", margin: 0 }}>{h.name}</h3>
              <span className={`badge ${h.is_active ? "tone-ok" : "tone-muted"}`}>
                {h.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            <p className="muted small">{h.city} · {(h.accreditations ?? []).join(", ") || "No accreditation listed"}</p>
            {h.hospital_treatments?.length ? (
              <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
                {h.hospital_treatments.map((ht: { treatments: { name: string } | null; price_inr: number }) => (
                  <li key={`${h.id}-${ht.treatments?.name}`}>
                    {ht.treatments?.name} — <span className="tabular">{formatINRExact(ht.price_inr)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted small" style={{ margin: 0 }}>No treatment rates added yet.</p>
            )}
          </div>
        ))}
      </div>

      <div className="card card-lg section-tight">
        <h3>Add a hospital</h3>
        <form action={addHospital} className="inline-form">
          <div className="field">
            <label htmlFor="h-name">Name</label>
            <input id="h-name" name="name" required />
          </div>
          <div className="field">
            <label htmlFor="h-city">City</label>
            <input id="h-city" name="city" required />
          </div>
          <div className="field">
            <label htmlFor="h-acc">Accreditations (comma-separated)</label>
            <input id="h-acc" name="accreditations" placeholder="JCI, NABH" />
          </div>
          <button className="btn btn-primary btn-sm" type="submit">Add</button>
        </form>
        <p className="disclaimer">
          New hospitals are placeholders until a signed partnership agreement is in
          place and treatment rates are added.
        </p>
      </div>
    </>
  );
}
