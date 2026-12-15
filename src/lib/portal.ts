import { createClient } from "./supabase/server";
import { requirePatient, type SessionUser } from "./auth";
import type { CaseRow } from "./types";

export type PortalData = {
  user: SessionUser;
  caseRow: CaseRow;
};

export async function getPortalCase(): Promise<PortalData | null> {
  const user = await requirePatient();
  const supabase = await createClient();

  const { data } = await supabase
    .from("cases")
    .select(`
      *,
      hospitals ( name, city ),
      treatments ( name ),
      visas ( status )
    `)
    .order("created_at", { ascending: false })
    .limit(1);

  const rows = (data ?? []) as unknown as CaseRow[];
  if (!rows.length) return null;
  return { user, caseRow: rows[0] };
}
