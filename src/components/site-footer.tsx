import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container cols">
        <div style={{ maxWidth: 420 }}>
          <div className="brand" style={{ marginBottom: 8 }}>
            <span className="brand-mark" aria-hidden>✚</span>
            MedSetu
          </div>
          <p>
            MedSetu is a coordination company. We are not a hospital and we do not
            employ doctors. All treatment is provided by independent, accredited
            hospitals in India.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <p><Link href="/treatments">Treatments</Link></p>
          <p><Link href="/hospitals">Hospitals</Link></p>
          <p><Link href="/how-it-works">How it works</Link></p>
          <p><Link href="/estimator">Cost estimator</Link></p>
        </div>
        <div>
          <h4>Company</h4>
          <p><Link href="/contact">Contact</Link></p>
          <p><Link href="/login">Patient sign in</Link></p>
          <p><Link href="/signup">Create an account</Link></p>
        </div>
      </div>
      <div className="container">
        <p className="disclaimer">
          Cost figures on this website are indicative estimates based on typical
          packaged rates and are not binding quotations. MedSetu does not promise
          clinical outcomes and does not provide medical advice; your treating
          hospital and doctors decide all clinical matters. © MedSetu. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
