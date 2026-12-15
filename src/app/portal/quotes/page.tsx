import { getPortalCase } from "@/lib/portal";
import { createClient } from "@/lib/supabase/server";
import { formatINRExact, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Quote" };

export default async function PortalQuotePage() {
  const portal = await getPortalCase();
  if (!portal) return <EmptyState />;

  const supabase = await createClient();
  const { data: quotes } = await supabase
    .from("quotes")
    .select("*, quote_items (*)")
    .eq("case_id", portal.caseRow.id)
    .order("created_at", { ascending: false });

  if (!quotes?.length) {
    return (
      <div className="card card-lg">
        <h2>Quote on its way</h2>
        <p className="muted">
          Your coordinator is collecting itemised quotes from hospitals. Once a
          quote is built, its full breakdown appears here.
        </p>
      </div>
    );
  }

  const latest = quotes[0];

  return (
    <>
      <div className="card card-lg">
        <div className="row">
          <h2 style={{ margin: 0 }}>Itemised quote</h2>
          <span className={`badge ${latest.is_final ? "tone-ok" : "tone-warn"}`}>
            {latest.is_final ? "Final" : "Draft"}
          </span>
        </div>
        <p className="muted small">Prepared {formatDate(latest.created_at)}</p>
        <table>
          <thead>
            <tr><th>Item</th><th className="num">Amount</th></tr>
          </thead>
          <tbody>
            {(latest.quote_items ?? []).map((item: { id: string; description: string; amount_inr: number }) => (
              <tr key={item.id}>
                <td>{item.description}</td>
                <td className="num tabular">{formatINRExact(item.amount_inr)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td><strong>Total</strong></td>
              <td className="num tabular"><strong>{formatINRExact(latest.total_inr)}</strong></td>
            </tr>
          </tfoot>
        </table>
        {latest.notes && <p className="muted small">{latest.notes}</p>}
        <p className="disclaimer">
          Indicative until marked final; even a final quote can change if your
          doctors advise a different course of treatment. Hospital bills are paid
          directly to the hospital.
        </p>
      </div>

      {quotes.length > 1 && (
        <p className="muted small" style={{ marginTop: 12 }}>
          {quotes.length - 1} earlier version{quotes.length > 2 ? "s" : ""} of this quote are on file.
        </p>
      )}
    </>
  );
}

function EmptyState() {
  return (
    <div className="card card-lg">
      <h2>Quote on its way</h2>
      <p className="muted">Once your case begins, the itemised quote appears here.</p>
    </div>
  );
}
