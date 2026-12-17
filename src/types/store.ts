export interface ProductVariant {
  id: string;
  label: string;
  colorHex?: string;
  priceDelta?: number;
  inStock: boolean;
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: "Audio" | "Wearables" | "Charging" | "Peripherals" | "Carry";
  description: string;
  price: number;
  mrp: number;
  discountPercent: number;
  rating: number;
  ratingCount: number;
  image: string;
  badge?: string;
  variants: ProductVariant[];
}

export interface BagItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: "flat" | "percentage";
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiry: string;
  terms: string[];
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export type PaymentMethodType = "upi" | "card" | "netbanking" | "cod" | "razorpay";

export type CardNetwork = "Visa" | "Mastercard" | "RuPay" | null;

export interface BankOption {
  id: string;
  name: string;
  shortName: string;
  isPopular?: boolean;
}

export interface OrderReceipt {
  orderId: string;
  transactionId?: string;
  amountPaid: number;
  paymentMethodLabel: string;
  paymentType: PaymentMethodType;
  paidAt: string;
  estimatedDelivery: string;
  address: Address;
  items: Array<{
    productId: string;
    name: string;
    brand: string;
    variantLabel: string;
    image: string;
    quantity: number;
    unitPrice: number;
  }>;
  totals: PricingBreakdown;
  appliedCouponCode: string | null;
}

export interface PricingBreakdown {
  totalMrp: number;
  productDiscount: number;
  subtotal: number;
  couponDiscount: number;
  deliveryFee: number;
  amountForFreeDelivery: number;
  amountPayable: number;
  totalSavings: number;
  isCodEligible: boolean;
  itemCount: number;
}
