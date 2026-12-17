import type { BagItem, Coupon, PricingBreakdown, Product } from "@/types/store";

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_ORDER_AMOUNT = 5000;

/**
 * Computes the unit selling price and MRP for a specific product + variant.
 */
export function getVariantPricing(product: Product, variantId: string) {
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const delta = variant?.priceDelta ?? 0;
  const unitPrice = Math.max(0, product.price + delta);
  const unitMrp = Math.max(unitPrice, product.mrp + delta);
  return { variant, unitPrice, unitMrp };
}

/**
 * Computes coupon discount amount for a given subtotal.
 */
export function calculateCouponDiscount(subtotal: number, coupon: Coupon | null): number {
  if (!coupon || subtotal < coupon.minOrder) {
    return 0;
  }

  if (coupon.type === "flat") {
    return Math.min(coupon.value, subtotal);
  }

  const rawPercentageDiscount = Math.round((subtotal * coupon.value) / 100);
  const capped = coupon.maxDiscount
    ? Math.min(rawPercentageDiscount, coupon.maxDiscount)
    : rawPercentageDiscount;
  return Math.min(capped, subtotal);
}

/**
 * Calculates full bag pricing breakdown in sync across Bag, Coupons, and Checkout.
 */
export function calculatePricingBreakdown(
  bagItems: BagItem[],
  products: Product[],
  appliedCoupon: Coupon | null
): PricingBreakdown {
  let totalMrp = 0;
  let subtotal = 0;
  let itemCount = 0;

  for (const item of bagItems) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || item.quantity <= 0) continue;

    const { unitPrice, unitMrp } = getVariantPricing(product, item.variantId);
    totalMrp += unitMrp * item.quantity;
    subtotal += unitPrice * item.quantity;
    itemCount += item.quantity;
  }

  const productDiscount = Math.max(0, totalMrp - subtotal);
  const couponDiscount = calculateCouponDiscount(subtotal, appliedCoupon);
  const afterCoupon = Math.max(0, subtotal - couponDiscount);

  const qualifiesFreeDelivery = subtotal === 0 || subtotal > FREE_DELIVERY_THRESHOLD;
  const deliveryFee = qualifiesFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const amountForFreeDelivery =
    subtotal > 0 && subtotal <= FREE_DELIVERY_THRESHOLD
      ? FREE_DELIVERY_THRESHOLD - subtotal + 1
      : 0;

  const amountPayable = afterCoupon + deliveryFee;
  const totalSavings = productDiscount + couponDiscount + (subtotal > FREE_DELIVERY_THRESHOLD ? STANDARD_DELIVERY_FEE : 0);
  const isCodEligible = amountPayable > 0 && amountPayable < COD_MAX_ORDER_AMOUNT;

  return {
    totalMrp,
    productDiscount,
    subtotal,
    couponDiscount,
    deliveryFee,
    amountForFreeDelivery,
    amountPayable,
    totalSavings,
    isCodEligible,
    itemCount,
  };
}
