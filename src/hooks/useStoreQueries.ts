
import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import type {
  Address,
  BagItem,
  Coupon,
  OrderReceipt,
  PaymentMethodType,
  PricingBreakdown,
  Product,
} from "@/types/store";
import { formatINR } from "@/utils/currency";
import { calculateCouponDiscount, getVariantPricing } from "@/utils/pricing";

export type SortOption = "featured" | "price-asc" | "price-desc" | "discount-desc";

export interface ProductQueryFilters {
  category: string;
  search: string;
  sortBy: SortOption;
  priceMax?: number;
}

export const PRODUCTS_PAGE_SIZE = 12;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function applyProductFilters(filters: ProductQueryFilters): Product[] {
  let list = [...PRODUCTS];

  if (filters.category && filters.category !== "All") {
    list = list.filter((p) => p.category === filters.category);
  }

  if (filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (typeof filters.priceMax === "number") {
    list = list.filter((p) => p.price <= filters.priceMax!);
  }

  switch (filters.sortBy) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "discount-desc":
      list.sort((a, b) => b.discountPercent - a.discountPercent);
      break;
    default:
      break;
  }

  return list;
}

export interface PaginatedProductsResponse {
  items: Product[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  nextPage: number | null;
}

export function useInfiniteProductsQuery(filters: ProductQueryFilters) {
  return useInfiniteQuery<PaginatedProductsResponse>({
    queryKey: ["products-infinite", filters],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = Number(pageParam) || 1;
      await delay(page === 1 ? 280 : 350);

      const filtered = applyProductFilters(filters);
      const totalCount = filtered.length;
      const totalPages = Math.max(1, Math.ceil(totalCount / PRODUCTS_PAGE_SIZE));
      const start = (page - 1) * PRODUCTS_PAGE_SIZE;
      const items = filtered.slice(start, start + PRODUCTS_PAGE_SIZE);
      const nextPage = page < totalPages ? page + 1 : null;

      return {
        items,
        page,
        pageSize: PRODUCTS_PAGE_SIZE,
        totalCount,
        totalPages,
        nextPage,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });
}

export interface EvaluatedCoupon {
  coupon: Coupon;
  isAvailable: boolean;
  estimatedSavings: number;
  amountNeeded: number;
  unavailableReason: string;
  isBestOffer: boolean;
}

export function useCouponsQuery(subtotal: number) {
  return useQuery<{
    available: EvaluatedCoupon[];
    unavailable: EvaluatedCoupon[];
  }>({
    queryKey: ["coupons", subtotal],
    queryFn: async () => {
      await delay(180);

      const evaluated: EvaluatedCoupon[] = COUPONS.map((coupon) => {
        const isAvailable = subtotal >= coupon.minOrder;
        const estimatedSavings = isAvailable ? calculateCouponDiscount(subtotal, coupon) : 0;
        const amountNeeded = Math.max(0, coupon.minOrder - subtotal);

        return {
          coupon,
          isAvailable,
          estimatedSavings,
          amountNeeded,
          unavailableReason: isAvailable
            ? ""
            : `Add ${formatINR(amountNeeded)} more to unlock`,
          isBestOffer: false,
        };
      });

      const available = evaluated
        .filter((e) => e.isAvailable)
        .sort((a, b) => b.estimatedSavings - a.estimatedSavings);

      if (available.length > 0 && available[0].estimatedSavings > 0) {
        available[0] = { ...available[0], isBestOffer: true };
      }

      const unavailable = evaluated
        .filter((e) => !e.isAvailable)
        .sort((a, b) => a.amountNeeded - b.amountNeeded);

      return { available, unavailable };
    },
  });
}

export function validateCouponCode(
  rawCode: string,
  subtotal: number
): { ok: true; coupon: Coupon } | { ok: false; error: string } {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { ok: false, error: "Please enter a coupon code." };
  }

  const found = COUPONS.find((c) => c.code === code);
  if (!found) {
    return { ok: false, error: `Coupon "${code}" is invalid or expired.` };
  }

  if (subtotal < found.minOrder) {
    const diff = found.minOrder - subtotal;
    return {
      ok: false,
      error: `Add ${formatINR(diff)} more to apply ${found.code} (min. order ${formatINR(found.minOrder)}).`,
    };
  }

  return { ok: true, coupon: found };
}

export interface ProcessPaymentPayload {
  bagItems: BagItem[];
  pricing: PricingBreakdown;
  address: Address;
  paymentType: PaymentMethodType;
  paymentMethodLabel: string;
  appliedCouponCode: string | null;
  upiId?: string;
  transactionId?: string;
}

export function useProcessPaymentMutation() {
  return useMutation<OrderReceipt, Error, ProcessPaymentPayload>({
    mutationFn: async (payload) => {
      if (payload.paymentType !== "razorpay") {
        await delay(1400);
      }

      if (
        payload.paymentType === "upi" &&
        payload.upiId?.trim().toLowerCase() === "fail@upi"
      ) {
        throw new Error("Payment declined by UPI handle (fail@upi). Please try another method or retry.");
      }

      const now = new Date();
      const estimatedDate = new Date(now);
      estimatedDate.setDate(now.getDate() + 3);

      const items = payload.bagItems
        .map((item) => {
          const product = PRODUCTS.find((p) => p.id === item.productId);
          if (!product) return null;
          const { variant, unitPrice } = getVariantPricing(product, item.variantId);
          return {
            productId: product.id,
            name: product.name,
            brand: product.brand,
            variantLabel: variant.label,
            image: product.image,
            quantity: item.quantity,
            unitPrice,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const orderNum = Math.floor(100000 + Math.random() * 900000);

      return {
        orderId: `QK-${orderNum}`,
        transactionId: payload.transactionId,
        amountPaid: payload.pricing.amountPayable,
        paymentMethodLabel: payload.paymentMethodLabel,
        paymentType: payload.paymentType,
        paidAt: now.toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        estimatedDelivery: estimatedDate.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
        }),
        address: payload.address,
        items,
        totals: payload.pricing,
        appliedCouponCode: payload.appliedCouponCode,
      };
    },
  });
}
