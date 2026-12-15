import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatINR, formatUSD, INR_PER_USD } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Cost estimator" };

const FLIGHTS_INR = 1_60_000;
const STAY_PER_NIGHT_INR = 5_500;

export default async function EstimatorPage() {
  const supabase = await createClient();
  const { data: treatments } = await supabase
    .from("treatments")
    .select("*")
    .order("category")
    .order("name");

  const rows = (treatments ?? []).map((t) => {
    const usInInr = t.us_price_usd * INR_PER_USD;
    const travel = FLIGHTS_INR + (t.typical_stay_days + 4) * STAY_PER_NIGHT_INR;
    const indiaTotal = t.india_price_inr + travel;
    const saving = usInInr - indiaTotal;
    const pct = usInInr > 0 ? Math.max(0, Math.round((saving / usInInr) * 100)) : 0;
    return { t, usInInr, travel, indiaTotal, saving, pct };
  });

  return (
    <div className="container">
      <div className="page-head">
        <p className="eyebrow">Cost estimator</p>
        <h1>The full picture: treatment plus travel, side by side</h1>
        <p className="muted" style={{ maxWidth: "44em" }}>
          Converted at ₹{INR_PER_USD} per US dollar. Travel assumes two return
          flights and a stay near the hospital for the treatment window plus a few
          days. These are indicative estimates — your hospital&apos;s itemised quote
          is the binding figure.
        </p>
      </div>

      <div className="card card-lg" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Treatment</th>
              <th className="num">US list price</th>
              <th className="num">US price in ₹</th>
              <th className="num">India package</th>
              <th className="num">Travel & stay</th>
              <th className="num">India, all-in</th>
              <th className="num">Est. saving</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ t, usInInr, travel, indiaTotal, saving, pct }) => (
              <tr key={t.id}>
                <td>
                  <Link href={`/treatments/${t.slug}`}><strong>{t.name}</strong></Link>
                  <br />
                  <span className="muted small">{t.category} · stay {t.typical_stay_days} days</span>
                </td>
                <td className="num tabular">{formatUSD(t.us_price_usd)}</td>
                <td className="num tabular">{formatINR(usInInr)}</td>
                <td className="num tabular">{formatINR(t.india_price_inr)}</td>
                <td className="num tabular">{formatINR(travel)}</td>
                <td className="num tabular"><strong>{formatINR(indiaTotal)}</strong></td>
                <td className="num tabular">
                  {saving > 0 ? (
                    <><strong style={{ color: "var(--teal-dark)" }}>{formatINR(saving)}</strong><br />
                      <span className="muted small">≈ {pct}%</span></>
                  ) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="disclaimer">
        Costs are indicative, not binding, and exclude complications, extra nights
        on medical advice, and personal expenses. MedSetu does not promise clinical
        outcomes. Enquire with your reports for an itemised quote.
      </p>

      <div className="section-tight">
        <Link href="/#enquiry" className="btn btn-primary">Get an itemised quote</Link>
      </div>
    </div>
  );
}
