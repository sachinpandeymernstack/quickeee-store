import type { CardNetwork } from "@/types/store";

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

export function isValidUpiId(upiId: string): boolean {
  return UPI_REGEX.test(upiId.trim());
}

/**
 * Strips non-digits and groups card number in fours (max 16 digits).
 */
export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function detectCardNetwork(raw: string): CardNetwork {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  // RuPay ranges: 60, 6521, 6522, 81, 82, 508
  if (
    digits.startsWith("60") ||
    digits.startsWith("6521") ||
    digits.startsWith("6522") ||
    digits.startsWith("81") ||
    digits.startsWith("82") ||
    digits.startsWith("508")
  ) {
    return "RuPay";
  }

  if (digits.startsWith("4")) {
    return "Visa";
  }

  const firstTwo = Number(digits.slice(0, 2));
  const firstFour = Number(digits.slice(0, 4));
  if (
    (digits.length >= 2 && firstTwo >= 51 && firstTwo <= 55) ||
    (digits.length >= 4 && firstFour >= 2221 && firstFour <= 2720)
  ) {
    return "Mastercard";
  }

  return null;
}

export function isValidCardNumber(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 16;
}

export function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidExpiry(mmYY: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(mmYY.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  return true;
}

export function isValidCvv(raw: string): boolean {
  return /^\d{3,4}$/.test(raw.trim());
}
