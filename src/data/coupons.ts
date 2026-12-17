import type { Coupon } from "@/types/store";

export const COUPONS: Coupon[] = [
  {
    code: "QUICK100",
    title: "Flat ₹100 off",
    description: "Instant ₹100 savings on quick everyday tech essentials.",
    type: "flat",
    value: 100,
    minOrder: 699,
    expiry: "31 Dec 2026",
    terms: [
      "Valid on orders with subtotal of ₹699 or more.",
      "Applicable once per order; cannot be combined with other offers.",
    ],
  },
  {
    code: "QUICK200",
    title: "Flat ₹200 off",
    description: "Save ₹200 flat on orders above ₹1,499.",
    type: "flat",
    value: 200,
    minOrder: 1499,
    expiry: "31 Dec 2026",
    terms: [
      "Minimum bag subtotal of ₹1,499 required.",
      "Valid across all categories including Audio and Charging.",
    ],
  },
  {
    code: "SAVE15",
    title: "15% off up to ₹300",
    description: "Get 15% instant discount capped at ₹300 on orders ₹1,200+.",
    type: "percentage",
    value: 15,
    maxDiscount: 300,
    minOrder: 1200,
    expiry: "31 Dec 2026",
    terms: [
      "15% off bag subtotal, maximum discount ₹300.",
      "Valid on minimum order value of ₹1,200.",
    ],
  },
  {
    code: "TECH20",
    title: "20% off up to ₹750",
    description: "Big cart bonus: 20% off up to ₹750 on orders above ₹4,500.",
    type: "percentage",
    value: 20,
    maxDiscount: 750,
    minOrder: 4500,
    expiry: "15 Jan 2027",
    terms: [
      "Minimum bag subtotal of ₹4,500 required.",
      "Maximum discount capped at ₹750.",
    ],
  },
  {
    code: "MEGA500",
    title: "Flat ₹500 off",
    description: "Premium gear reward: ₹500 off on orders ₹6,000 and above.",
    type: "flat",
    value: 500,
    minOrder: 6000,
    expiry: "31 Jan 2027",
    terms: [
      "Applicable on orders of ₹6,000 or more.",
      "Valid on prepaid and Cash on Delivery orders where eligible.",
    ],
  },
  {
    code: "FREEDROP",
    title: "Flat ₹50 off",
    description: "Starter perk: ₹50 off on any order above ₹499.",
    type: "flat",
    value: 50,
    minOrder: 499,
    expiry: "31 Dec 2026",
    terms: [
      "Minimum bag subtotal of ₹499 required.",
      "Only one coupon may be applied per checkout.",
    ],
  },
];
