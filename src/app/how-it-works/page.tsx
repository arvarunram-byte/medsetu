import Link from "next/link";

export const metadata = { title: "How it works" };

const PHASES = [
  {
    t: "Enquiry",
    you: "Send us your reports and what you have been quoted at home.",
    us: "A coordinator reviews your case and replies within one working day.",
  },
  {
    t: "Doctor consult",
    you: "Attend a video consult with a shortlisted specialist.",
    us: "We arrange the consult, translate your reports, and make sure your questions are answered first.",
  },
  {
    t: "Quote & hospital confirmation",
    you: "Compare itemised quotes and choose your hospital.",
    us: "We bring line-by-line quotes, flag what is excluded, and confirm your dates with the hospital.",
  },
  {
    t: "Medical visa",
    you: "Submit your visa application at the Indian mission in your country.",
    us: "The hospital issues the invitation documentation; we check your paperwork before you apply.",
  },
  {
    t: "Travel & arrival",
    you: "Fly in; a guest is welcome to accompany you.",
    us: "We book flights around your treatment dates and arrange a stay within minutes of the hospital.",
  },
  {
    t: "Treatment & going home",
    you: "Have your treatment and recovery; attend discharge planning.",
    us: "We stay on the ground through discharge, hand you a follow-up plan, and remain reachable after you fly home.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="container narrow">
      <div className="page-head">
        <p className="eyebrow">How it works</p>
        <h1>Six phases, and exactly who does what</h1>
        <p className="muted">
          MedSetu coordinates the journey. The hospital treats you. Nothing in this
          page is a clinical promise — every medical decision belongs to you and
          your doctors.
        </p>
      </div>

      <ol className="timeline" style={{ margin: "32px 0 0" }}>
        {PHASES.map((p, i) => (
          <li key={p.t} className={i === 0 ? "current" : ""}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: 8 }}>{p.t}</h3>
            <p className="small" style={{ marginBottom: 4 }}><strong>You:</strong> {p.you}</p>
            <p className="small muted" style={{ marginBottom: 0 }}><strong>MedSetu:</strong> {p.us}</p>
          </li>
        ))}
      </ol>

      <div className="card card-lg section-tight">
        <h3>What it costs</h3>
        <p>
          A flat <strong className="tabular">₹50,000</strong> coordination fee, payable
          once your hospital is confirmed. Hospital bills, flights and your stay are
          paid by you directly to the provider — we take no cut from any hospital.
        </p>
        <Link href="/#enquiry" className="btn btn-primary">Start your enquiry</Link>
      </div>
    </div>
  );
}
