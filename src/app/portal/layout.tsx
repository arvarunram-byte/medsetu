import Link from "next/link";
import { requirePatient } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

const LINKS = [
  ["/portal", "Case summary"],
  ["/portal/quotes", "Quote"],
  ["/portal/documents", "Documents"],
  ["/portal/appointments", "Appointments"],
  ["/portal/payments", "Payments"],
  ["/portal/visa", "Visa"],
  ["/portal/messages", "Messages"],
] as const;

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePatient();

  return (
    <div className="container">
      <div className="page-head row">
        <div>
          <p className="eyebrow">Patient portal</p>
          <h1 style={{ fontSize: "1.8rem", marginBottom: 0 }}>Hello, {user.fullName || "there"}</h1>
        </div>
        <SignOutButton />
      </div>
      <nav className="portal-nav" aria-label="Portal">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href}>{label}</Link>
        ))}
      </nav>
      <div className="section-tight">{children}</div>
    </div>
  );
}
