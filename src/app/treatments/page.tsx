import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatINR, formatUSD, INR_PER_USD } from "@/lib/format";
import type { Treatment } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Treatments" };

export default async function TreatmentsPage() {
  const supabase = await createClient();
  const { data: treatments } = await supabase
    .from("treatments")
    .select("*")
    .order("category")
    .order("name");

  const byCategory = new Map<string, Treatment[]>();
  for (const t of treatments ?? []) {
    const list = byCategory.get(t.category) ?? [];
    list.push(t);
    byCategory.set(t.category, list);
  }

  return (
    <div className="container">
      <div className="page-head">
        <p className="eyebrow">Treatments</p>
        <h1>Procedures international patients commonly travel for</h1>
        <p className="muted" style={{ maxWidth: "44em" }}>
          Indicative package ranges from our partner hospitals. Every journey begins
          with your reports and a doctor consult, and your binding figure is always
          the hospital&apos;s itemised written quote.
        </p>
      </div>

      {[...byCategory.entries()].map(([category, list]) => (
        <section key={category} className="section-tight">
          <h2 style={{ fontSize: "1.4rem" }}>{category}</h2>
          <div className="grid grid-3" style={{ marginTop: 12 }}>
            {list.map((t) => {
              const saving = t.us_price_usd * INR_PER_USD - t.india_price_inr;
              const pct = Math.max(0, Math.round((saving / (t.us_price_usd * INR_PER_USD)) * 100));
              return (
                <Link key={t.id} href={`/treatments/${t.slug}`} className="card" style={{ color: "inherit" }}>
                  <h3 style={{ fontSize: "1.05rem" }}>{t.name}</h3>
                  <p className="muted small" style={{ minHeight: 60 }}>{t.description}</p>
                  <p className="small tabular" style={{ margin: 0 }}>
                    US {formatUSD(t.us_price_usd)} · India from <strong>{formatINR(t.india_price_inr)}</strong>
                    <br />
                    <span className="muted">Typical stay {t.typical_stay_days} days · approx. {pct}% lower</span>
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
