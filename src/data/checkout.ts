import type { Address, BankOption } from "@/types/store";

export const SAVED_ADDRESSES: Address[] = [
  {
    id: "addr-home",
    label: "Home",
    fullName: "Aarav Sharma",
    phone: "+91 98765 43210",
    line1: "402, Indiranagar Residency, 12th Main Road",
    line2: "HAL 2nd Stage",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    isDefault: true,
  },
  {
    id: "addr-work",
    label: "Work",
    fullName: "Aarav Sharma",
    phone: "+91 98765 43210",
    line1: "Tower B, 5th Floor, Outer Ring Road",
    line2: "Bellandur",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560103",
  },
];

export const BANKS: BankOption[] = [
  { id: "hdfc", name: "HDFC Bank", shortName: "HDFC", isPopular: true },
  { id: "icici", name: "ICICI Bank", shortName: "ICICI", isPopular: true },
  { id: "sbi", name: "State Bank of India", shortName: "SBI", isPopular: true },
  { id: "axis", name: "Axis Bank", shortName: "Axis", isPopular: true },
  { id: "kotak", name: "Kotak Mahindra Bank", shortName: "Kotak" },
  { id: "yes", name: "YES Bank", shortName: "YES" },
  { id: "idfc", name: "IDFC FIRST Bank", shortName: "IDFC" },
  { id: "indusind", name: "IndusInd Bank", shortName: "IndusInd" },
  { id: "pnb", name: "Punjab National Bank", shortName: "PNB" },
  { id: "bob", name: "Bank of Baroda", shortName: "BOB" },
];

export const UPI_APPS = [
  { id: "gpay", name: "Google Pay", handleHint: "@okicici" },
  { id: "phonepe", name: "PhonePe", handleHint: "@ybl" },
  { id: "paytm", name: "Paytm", handleHint: "@paytm" },
] as const;
