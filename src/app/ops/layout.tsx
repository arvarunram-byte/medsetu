import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

export default async function OpsLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();

  return (
    <div className="container">
      <div className="page-head row">
        <div>
          <p className="eyebrow">Ops console</p>
          <h1 style={{ fontSize: "1.8rem", marginBottom: 0 }}>{user.fullName || "Staff"}</h1>
        </div>
        <SignOutButton />
      </div>
      <nav className="portal-nav" aria-label="Console">
        <Link href="/ops">Dashboard</Link>
        <Link href="/ops/leads">Leads</Link>
        <Link href="/ops/cases">Cases</Link>
        <Link href="/ops/hospitals">Hospitals</Link>
      </nav>
      <div className="section-tight">{children}</div>
    </div>
  );
}
