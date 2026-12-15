import Link from "next/link";
import { getSessionUser } from "@/lib/auth";

export async function SiteHeader() {
  const user = await getSessionUser();

  return (
    <header className="site-header">
      <div className="container inner">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden>✚</span>
          MedSetu
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/treatments">Treatments</Link>
          <Link href="/hospitals">Hospitals</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/estimator">Cost estimator</Link>
          <Link href="/contact">Contact</Link>
          {user ? (
            user.role === "patient" ? (
              <Link href="/portal" className="btn btn-primary btn-sm">My case</Link>
            ) : (
              <Link href="/ops" className="btn btn-primary btn-sm">Ops console</Link>
            )
          ) : (
            <Link href="/login" className="btn btn-secondary btn-sm">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
