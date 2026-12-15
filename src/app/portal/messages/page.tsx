import { getPortalCase } from "@/lib/portal";
import { createClient } from "@/lib/supabase/server";
import { sendPortalMessage } from "@/app/actions/portal";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Messages" };

export default async function PortalMessagesPage() {
  const portal = await getPortalCase();
  if (!portal) {
    return (
      <div className="card card-lg">
        <h2>Messages</h2>
        <p className="muted">Once your case begins, you can message your coordinator here.</p>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: messages } = await supabase
    .from("messages")
    .select("id, body, created_at, sender_id, is_internal, profiles ( full_name, role )")
    .eq("case_id", portal.caseRow.id)
    .order("created_at", { ascending: true });

  return (
    <div className="card card-lg">
      <h2>Messages</h2>
      <div className="stack-sm">
        {((messages ?? []) as unknown as MsgRow[]).map((m) => (
          <div key={m.id} className="card" style={{ padding: 16 }}>
            <div className="row small">
              <strong>
                {m.profiles?.full_name || "Coordinator"}
                {m.profiles?.role === "patient" ? " (you)" : ""}
              </strong>
              <span className="muted tabular">{formatDateTime(m.created_at)}</span>
            </div>
            <p style={{ margin: "8px 0 0", whiteSpace: "pre-wrap" }}>{m.body}</p>
          </div>
        ))}
        {!messages?.length && (
          <p className="muted">
            No messages yet. Ask anything about your case — dates, documents, the visa,
            what a quote line means — and your coordinator replies here.
          </p>
        )}
      </div>

      <form action={sendPortalMessage} style={{ marginTop: 20 }}>
        <input type="hidden" name="case_id" value={portal.caseRow.id} />
        <div className="field">
          <label htmlFor="msg-body">Write to your coordinator</label>
          <textarea id="msg-body" name="body" required maxLength={4000}
            placeholder="Type your message…" />
        </div>
        <button className="btn btn-primary" type="submit">Send message</button>
      </form>
    </div>
  );
}

type MsgRow = {
  id: string;
  body: string;
  created_at: string;
  sender_id: string;
  is_internal: boolean;
  profiles: { full_name: string; role: string } | null;
};
