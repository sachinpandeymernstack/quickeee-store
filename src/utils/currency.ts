const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric rupee amount in Indian numbering format (e.g., ₹1,299, ₹12,499).
 */
export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return inrFormatter.format(safeAmount);
}
