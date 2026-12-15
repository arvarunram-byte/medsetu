import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: {
    default: "MedSetu — Medical travel to India, coordinated end to end",
    template: "%s · MedSetu",
  },
  description:
    "MedSetu coordinates hospital selection, itemised quotes, medical visa, travel, stay and aftercare for international patients choosing surgery in India. Coordination company, not a hospital.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
