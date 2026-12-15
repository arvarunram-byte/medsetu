import { createClient } from "@/lib/supabase/server";
import { EnquiryForm } from "@/components/enquiry-form";

export const dynamic = "force-dynamic";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const supabase = await createClient();
  const { data: treatments } = await supabase.from("treatments").select("id, name").order("name");

  return (
    <div className="container narrow">
      <div className="page-head">
        <p className="eyebrow">Contact</p>
        <h1>Talk to a coordinator</h1>
        <p className="muted">
          Write to <a href="mailto:hello@medsetu.example">hello@medsetu.example</a> or
          send the form below. We reply within one working day, in plain language.
        </p>
      </div>

      <EnquiryForm treatments={treatments ?? []} />
    </div>
  );
}
