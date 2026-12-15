import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatINR, formatUSD, INR_PER_USD } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function TreatmentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: treatment } = await supabase
    .from("treatments")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!treatment) notFound();

  const { data: offers } = await supabase
    .from("hospital_treatments")
    .select("price_inr, stay_days, hospital_id, hospitals!inner (id, slug, name, city, accreditations, is_active)")
    .eq("treatment_id", treatment.id)
    .eq("hospitals.is_active", true);

  return (
    <div className="container narrow">
      <div className="page-head">
        <p className="eyebrow">{treatment.category}</p>
        <h1>{treatment.name}</h1>
        <p className="muted">{treatment.description}</p>
      </div>

      <div className="card card-lg">
        <h3>Indicative cost comparison</h3>
        <table>
          <tbody>
            <tr>
              <td>Typical US list price</td>
              <td className="num">{formatUSD(treatment.us_price_usd)} ≈ {formatINR(treatment.us_price_usd * INR_PER_USD)}</td>
            </tr>
            <tr>
              <td>India package, from</td>
              <td className="num"><strong>{formatINR(treatment.india_price_inr)}</strong></td>
            </tr>
            <tr>
              <td>Typical in-hospital stay</td>
              <td className="num">{treatment.typical_stay_days} days</td>
            </tr>
          </tbody>
        </table>
        <p className="disclaimer">
          Indicative figures, not binding quotations. Your quote depends on your
          reports, the chosen hospital and your clinical needs. MedSetu does not
          promise outcomes; your doctors do.
        </p>
      </div>

      <section className="section-tight">
        <h2 style={{ fontSize: "1.3rem" }}>Partner hospitals offering this</h2>
        <div className="grid grid-2" style={{ marginTop: 12 }}>
          {((offers ?? []) as unknown as Offer[]).map((o) => (
            <div key={o.hospital_id} className="card">
              <h3 style={{ fontSize: "1.02rem" }}>{o.hospitals.name}</h3>
              <p className="muted small" style={{ margin: 0 }}>
                {o.hospitals.city} · from {formatINR(o.price_inr)} · {o.stay_days} days
              </p>
            </div>
          ))}
          {!offers?.length && <p className="muted">Partner hospitals for this treatment are being confirmed.</p>}
        </div>
      </section>

      <div className="section-tight">
        <Link href="/#enquiry" className="btn btn-primary">Enquire about {treatment.name}</Link>
      </div>
    </div>
  );
}

type Offer = {
  price_inr: number;
  stay_days: number;
  hospital_id: string;
  hospitals: { name: string; city: string };
};
