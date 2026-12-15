export type LeadStatus = "new" | "contacted" | "qualified" | "converted" | "archived";
export type CaseStage =
  | "enquiry"
  | "consultation"
  | "quote_confirmation"
  | "visa"
  | "travel_arrival"
  | "treatment"
  | "recovery_aftercare"
  | "followup_departure";
export type CaseStatus = "open" | "on_hold" | "completed" | "cancelled";
export type VisaStatus = "not_started" | "documents_pending" | "applied" | "approved" | "rejected";

export const STAGE_LABELS: Record<CaseStage, string> = {
  enquiry: "Enquiry",
  consultation: "Doctor consult",
  quote_confirmation: "Quote & hospital confirmation",
  visa: "Medical visa",
  travel_arrival: "Travel & arrival",
  treatment: "Treatment",
  recovery_aftercare: "Recovery & aftercare",
  followup_departure: "Follow-up & departure",
};

export const STAGES: CaseStage[] = [
  "enquiry",
  "consultation",
  "quote_confirmation",
  "visa",
  "travel_arrival",
  "treatment",
  "recovery_aftercare",
  "followup_departure",
];

export const VISA_LABELS: Record<VisaStatus, string> = {
  not_started: "Not started",
  documents_pending: "Documents pending",
  applied: "Applied",
  approved: "Approved",
  rejected: "Rejected",
};

export const LEAD_LABELS: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  converted: "Converted",
  archived: "Archived",
};

export const STATUS_TONE: Record<string, string> = {
  new: "tone-info",
  contacted: "tone-info",
  qualified: "tone-warn",
  converted: "tone-ok",
  archived: "tone-muted",
  open: "tone-info",
  on_hold: "tone-warn",
  completed: "tone-ok",
  cancelled: "tone-muted",
  scheduled: "tone-info",
  pending: "tone-warn",
  paid: "tone-ok",
  refunded: "tone-muted",
  approved: "tone-ok",
  applied: "tone-info",
  documents_pending: "tone-warn",
  rejected: "tone-bad",
  not_started: "tone-muted",
  verified: "tone-ok",
  pending_verification: "tone-warn",
};

export type Treatment = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  typical_stay_days: number;
  us_price_usd: number;
  india_price_inr: number;
};

export type Hospital = {
  id: string;
  slug: string;
  name: string;
  city: string;
  accreditations: string[];
  description: string;
};

export type CaseRow = {
  id: string;
  case_number: string;
  patient_id: string;
  hospital_id: string | null;
  treatment_id: string | null;
  coordinator_id: string | null;
  stage: CaseStage;
  status: CaseStatus;
  quote_total_inr: number;
  expected_arrival: string | null;
  next_appointment_at: string | null;
  created_at: string;
  updated_at: string;
  patients?: { profiles?: { full_name?: string } };
  hospitals?: { name?: string; city?: string } | null;
  treatments?: { name?: string } | null;
  visas?: { status: VisaStatus } | null;
};
