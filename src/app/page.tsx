import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SavingsCalculator } from "@/components/savings-calculator";
import { EnquiryForm } from "@/components/enquiry-form";
import { formatINR, formatUSD, INR_PER_USD } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const [{ data: treatments }, { data: hospitals }] = await Promise.all([
    supabase.from("treatments").select("*").order("us_price_usd", { ascending: false }),
    supabase.from("hospitals").select("*").eq("is_active", true).limit(4),
  ]);

  const options = (treatments ?? []).map((t) => ({
    slug: t.slug,
    name: t.name,
    usPriceUsd: t.us_price_usd,
    indiaPriceInr: t.india_price_inr,
    stayDays: t.typical_stay_days,
  }));

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">Medical travel to India, coordinated</p>
            <h1>The surgery is in India. The hard part is everything around it.</h1>
            <p className="lead">
              The same accredited hospitals, the same procedures, at a fraction of
              US prices. MedSetu handles the rest — hospital selection, itemised
              quotes, doctor consults, the medical visa, flights, a place to stay
              and aftercare — for one flat coordination fee of ₹50,000.
            </p>
            <div className="trust-strip">
              <span className="trust-item">JCI &amp; NABH accredited hospitals</span>
              <span className="trust-item">One flat fee · ₹50,000</span>
              <span className="trust-item">No clinical promises — ever</span>
            </div>
            <div className="row" style={{ justifyContent: "flex-start" }}>
              <Link href="#enquiry" className="btn btn-primary">Start your enquiry</Link>
              <Link href="/how-it-works" className="btn btn-secondary">How it works</Link>
            </div>
          </div>
          <SavingsCalculator options={options} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid-4">
            {[
              { t: "Hospital selection", d: "We shortlist accredited hospitals that genuinely do your procedure well — not whoever pays us a commission." },
              { t: "Itemised quotes", d: "We collect written, line-by-line quotes so you can see what you are paying for, and what you are not." },
              { t: "Visa & travel", d: "Medical visa invitation letters, flight timing around treatment dates, and a stay near the hospital." },
              { t: "Aftercare at home", d: "Discharge summaries, medication lists and follow-up options you can use once you are home." },
            ].map((f) => (
              <div key={f.t} className="card">
                <h3 style={{ fontSize: "1.05rem" }}>{f.t}</h3>
                <p className="muted small" style={{ margin: 0 }}>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <p className="eyebrow">The process</p>
          <h2>Four steps from enquiry to flying home</h2>
          <div className="grid grid-4 steps" style={{ marginTop: 24 }}>
            {[
              { t: "Share your reports", d: "Send us your diagnosis, reports and what you have been quoted at home." },
              { t: "Compare real quotes", d: "We bring itemised quotes from shortlisted hospitals and set up doctor video consults." },
              { t: "Visa & travel", d: "With the hospital confirmed, we coordinate the medical visa and your dates." },
              { t: "Treatment & return", d: "We are on the ground through treatment, recovery and your follow-up plan." },
            ].map((s) => (
              <div key={s.t} className="step">
                <span className="step-number" aria-hidden />
                <div>
                  <h3 style={{ fontSize: "1.02rem", marginBottom: 4 }}>{s.t}</h3>
                  <p className="muted small" style={{ margin: 0 }}>{s.d}</p>
                </div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 16 }}>
            <Link href="/how-it-works">See all six phases, and who does what →</Link>
          </p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <p className="eyebrow">Treatments</p>
          <h2>Common journeys, indicative prices</h2>
          <div className="grid grid-3" style={{ marginTop: 24 }}>
            {(treatments ?? []).slice(0, 6).map((t) => (
              <Link key={t.id} href={`/treatments/${t.slug}`} className="card" style={{ color: "inherit" }}>
                <span className="badge tone-teal">{t.category}</span>
                <h3 style={{ fontSize: "1.05rem", marginTop: 12 }}>{t.name}</h3>
                <p className="muted small tabular" style={{ margin: 0 }}>
                  US {formatUSD(t.us_price_usd)} · India from {formatINR(t.india_price_inr)}
                </p>
              </Link>
            ))}
          </div>
          <p style={{ marginTop: 16 }}><Link href="/treatments">All treatments →</Link></p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <p className="eyebrow">Hospitals</p>
          <h2>Accredited partner hospitals</h2>
          <div className="grid grid-4" style={{ marginTop: 24 }}>
            {(hospitals ?? []).map((h) => (
              <div key={h.id} className="card">
                <h3 style={{ fontSize: "1.02rem" }}>{h.name}</h3>
                <p className="muted small" style={{ margin: 0 }}>{h.city}</p>
                <div className="stack-sm" style={{ marginTop: 12 }}>
                  {h.accreditations.map((a: string) => (
                    <span key={a} className="badge tone-teal" style={{ alignSelf: "flex-start" }}>{a}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 16 }}><Link href="/hospitals">Our hospital network →</Link></p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container narrow">
          <p className="eyebrow">Pricing</p>
          <h2>One flat fee. That is the whole business model.</h2>
          <div className="card card-lg" style={{ marginTop: 20 }}>
            <div className="row">
              <div>
                <div className="muted small" style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Coordination fee
                </div>
                <div className="tabular" style={{ fontFamily: "var(--font-display)", fontSize: "2.4rem", fontWeight: 700 }}>
                  ₹50,000
                </div>
              </div>
              <p className="muted small" style={{ maxWidth: 320, margin: 0 }}>
                Payable once your hospital is confirmed. Hospital bills, flights and
                stay are paid by you directly — we take no cut from any hospital.
              </p>
            </div>
            <hr className="divider" />
            <table>
              <tbody>
                <tr><td>Hospital selection and itemised quotes</td><td className="num">Included</td></tr>
                <tr><td>Doctor video consults arranged</td><td className="num">Included</td></tr>
                <tr><td>Medical visa documentation support</td><td className="num">Included</td></tr>
                <tr><td>Travel, stay and local coordination</td><td className="num">Included</td></tr>
                <tr><td>Aftercare planning and discharge follow-up</td><td className="num">Included</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container narrow">
          <p className="eyebrow">Questions</p>
          <h2>Frequently asked</h2>
          <div style={{ marginTop: 16 }}>
            {[
              {
                q: "Is MedSetu a hospital?",
                a: "No. We are a coordination company. Every hospital we work with is an independent, accredited institution that treats you under its own doctors and its own licence.",
              },
              {
                q: "Are the prices on this site what I will pay?",
                a: "They are indicative estimates based on typical packaged rates. Your binding figure is the itemised written quote from the hospital, which we help you obtain and understand.",
              },
              {
                q: "Do you promise treatment outcomes?",
                a: "No, and no one honest should. Doctors at the hospital discuss your specific case and its risks with you. We make sure the logistics never stand between you and that conversation.",
              },
              {
                q: "How does the medical visa work?",
                a: "Once a hospital confirms your case, it issues the invitation documentation your country's Indian mission requires. We coordinate the paperwork and timing — the visa decision rests with the consulate.",
              },
              {
                q: "When do I pay the ₹50,000?",
                a: "After you choose a hospital and before we begin visa and travel coordination. Hospital bills are paid by you directly to the hospital.",
              },
            ].map((f) => (
              <details key={f.q} className="card" style={{ marginBottom: 12 }}>
                <summary style={{ cursor: "pointer", fontWeight: 600 }}>{f.q}</summary>
                <p className="muted" style={{ marginBottom: 0, marginTop: 12 }}>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="enquiry">
        <div className="container narrow">
          <EnquiryForm treatments={(treatments ?? []).map((t) => ({ id: t.id, name: t.name }))} />
        </div>
      </section>
    </>
  );
}
