import { STATUS_TONE } from "@/lib/types";

const LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  converted: "Converted",
  archived: "Archived",
  open: "Open",
  on_hold: "On hold",
  completed: "Completed",
  cancelled: "Cancelled",
  scheduled: "Scheduled",
  pending: "Pending",
  paid: "Paid",
  refunded: "Refunded",
  not_started: "Not started",
  documents_pending: "Documents pending",
  applied: "Applied",
  approved: "Approved",
  rejected: "Rejected",
  verified: "Verified",
  rejected_doc: "Rejected",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const tone = STATUS_TONE[status] ?? "tone-muted";
  const text = label ?? LABELS[status] ?? status;
  return <span className={`badge ${tone}`}>{text}</span>;
}
