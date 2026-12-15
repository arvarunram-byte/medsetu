export const INR_PER_USD = 88;

export function formatINR(amount: number): string {
  if (amount >= 1_00_00_000) {
    return `₹${trim(amount / 1_00_00_000)} crore`;
  }
  if (amount >= 1_00_000) {
    return `₹${trim(amount / 1_00_000)} lakh`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatINRExact(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatUSD(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

function trim(value: number): string {
  return (Math.round(value * 100) / 100).toLocaleString("en-IN");
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
