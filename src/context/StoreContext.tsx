import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { toast } from "sonner";
import { SAVED_ADDRESSES } from "@/data/checkout";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import type {
  Address,
  BagItem,
  Coupon,
  OrderReceipt,
  PaymentMethodType,
  PricingBreakdown,
} from "@/types/store";
import { calculatePricingBreakdown } from "@/utils/pricing";

const STORAGE_KEY = "quickeee_store_v1";

interface PersistedState {
  bagItems: BagItem[];
  appliedCouponCode: string | null;
  addresses: Address[];
  selectedAddressId: string;
  lastPaymentMethod: PaymentMethodType;
  lastOrder: OrderReceipt | null;
  wishlistIds: string[];
}

const DEFAULT_STATE: PersistedState = {
  bagItems: [],
  appliedCouponCode: null,
  addresses: SAVED_ADDRESSES,
  selectedAddressId: SAVED_ADDRESSES[0]?.id ?? "",
  lastPaymentMethod: "razorpay",
  lastOrder: null,
  wishlistIds: [],
};

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      bagItems: Array.isArray(parsed.bagItems) ? parsed.bagItems : [],
      appliedCouponCode:
        typeof parsed.appliedCouponCode === "string" ? parsed.appliedCouponCode : null,
      addresses:
        Array.isArray(parsed.addresses) && parsed.addresses.length > 0
          ? parsed.addresses
          : SAVED_ADDRESSES,
      selectedAddressId:
        typeof parsed.selectedAddressId === "string" && parsed.selectedAddressId
          ? parsed.selectedAddressId
          : SAVED_ADDRESSES[0]?.id ?? "",
      lastPaymentMethod: parsed.lastPaymentMethod ?? "upi",
      lastOrder: parsed.lastOrder ?? null,
      wishlistIds: Array.isArray(parsed.wishlistIds) ? parsed.wishlistIds : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

type StoreAction =
  | { type: "ADD_TO_BAG"; productId: string; variantId: string; quantity?: number }
  | { type: "UPDATE_QUANTITY"; productId: string; variantId: string; quantity: number }
  | { type: "CHANGE_VARIANT"; productId: string; oldVariantId: string; newVariantId: string }
  | { type: "REMOVE_FROM_BAG"; productId: string; variantId: string }
  | { type: "APPLY_COUPON"; code: string }
  | { type: "REMOVE_COUPON" }
  | { type: "SELECT_ADDRESS"; addressId: string }
  | { type: "ADD_ADDRESS"; address: Address }
  | { type: "SET_PAYMENT_METHOD"; method: PaymentMethodType }
  | { type: "COMPLETE_ORDER"; receipt: OrderReceipt }
  | { type: "CLEAR_BAG" }
  | { type: "TOGGLE_WISHLIST"; productId: string };

function storeReducer(state: PersistedState, action: StoreAction): PersistedState {
  switch (action.type) {
    case "ADD_TO_BAG": {
      const qtyToAdd = action.quantity ?? 1;
      const existingIndex = state.bagItems.findIndex(
        (item) => item.productId === action.productId && item.variantId === action.variantId
      );

      if (existingIndex >= 0) {
        const updated = [...state.bagItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + qtyToAdd,
        };
        return { ...state, bagItems: updated };
      }

      return {
        ...state,
        bagItems: [
          ...state.bagItems,
          { productId: action.productId, variantId: action.variantId, quantity: qtyToAdd },
        ],
      };
    }

    case "UPDATE_QUANTITY": {
      if (action.quantity <= 0) {
        return {
          ...state,
          bagItems: state.bagItems.filter(
            (item) => !(item.productId === action.productId && item.variantId === action.variantId)
          ),
        };
      }

      return {
        ...state,
        bagItems: state.bagItems.map((item) =>
          item.productId === action.productId && item.variantId === action.variantId
            ? { ...item, quantity: action.quantity }
            : item
        ),
      };
    }

    case "CHANGE_VARIANT": {
      if (action.oldVariantId === action.newVariantId) return state;

      const sourceItem = state.bagItems.find(
        (item) => item.productId === action.productId && item.variantId === action.oldVariantId
      );
      if (!sourceItem) return state;

      const targetExists = state.bagItems.some(
        (item) => item.productId === action.productId && item.variantId === action.newVariantId
      );

      if (targetExists) {
        return {
          ...state,
          bagItems: state.bagItems
            .filter(
              (item) =>
                !(item.productId === action.productId && item.variantId === action.oldVariantId)
            )
            .map((item) =>
              item.productId === action.productId && item.variantId === action.newVariantId
                ? { ...item, quantity: item.quantity + sourceItem.quantity }
                : item
            ),
        };
      }

      return {
        ...state,
        bagItems: state.bagItems.map((item) =>
          item.productId === action.productId && item.variantId === action.oldVariantId
            ? { ...item, variantId: action.newVariantId }
            : item
        ),
      };
    }

    case "REMOVE_FROM_BAG":
      return {
        ...state,
        bagItems: state.bagItems.filter(
          (item) => !(item.productId === action.productId && item.variantId === action.variantId)
        ),
      };

    case "APPLY_COUPON":
      return { ...state, appliedCouponCode: action.code.trim().toUpperCase() };

    case "REMOVE_COUPON":
      return { ...state, appliedCouponCode: null };

    case "SELECT_ADDRESS":
      return { ...state, selectedAddressId: action.addressId };

    case "ADD_ADDRESS":
      return {
        ...state,
        addresses: [action.address, ...state.addresses],
        selectedAddressId: action.address.id,
      };

    case "SET_PAYMENT_METHOD":
      return { ...state, lastPaymentMethod: action.method };

    case "COMPLETE_ORDER":
      return {
        ...state,
        lastOrder: action.receipt,
        bagItems: [],
        appliedCouponCode: null,
      };

    case "CLEAR_BAG":
      return {
        ...state,
        bagItems: [],
        appliedCouponCode: null,
      };

    case "TOGGLE_WISHLIST": {
      const exists = state.wishlistIds.includes(action.productId);
      return {
        ...state,
        wishlistIds: exists
          ? state.wishlistIds.filter((id) => id !== action.productId)
          : [...state.wishlistIds, action.productId],
      };
    }

    default:
      return state;
  }
}

interface StoreContextValue {
  bagItems: BagItem[];
  appliedCoupon: Coupon | null;
  pricing: PricingBreakdown;
  addresses: Address[];
  selectedAddress: Address | null;
  lastPaymentMethod: PaymentMethodType;
  lastOrder: OrderReceipt | null;
  wishlistIds: string[];
  addToBag: (productId: string, variantId: string, quantity?: number) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  changeVariant: (productId: string, oldVariantId: string, newVariantId: string) => void;
  removeFromBag: (productId: string, variantId: string) => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  selectAddress: (addressId: string) => void;
  addAddress: (address: Omit<Address, "id">) => Address;
  setPaymentMethod: (method: PaymentMethodType) => void;
  completeOrder: (receipt: OrderReceipt) => void;
  clearBag: () => void;
  toggleWishlist: (productId: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(storeReducer, undefined, loadPersistedState);

  const appliedCoupon = useMemo(() => {
    if (!state.appliedCouponCode) return null;
    return COUPONS.find((c) => c.code === state.appliedCouponCode) ?? null;
  }, [state.appliedCouponCode]);

  const pricing = useMemo(
    () => calculatePricingBreakdown(state.bagItems, PRODUCTS, appliedCoupon),
    [state.bagItems, appliedCoupon]
  );

  // Auto-remove coupon if bag subtotal drops below coupon's minimum order
  useEffect(() => {
    if (appliedCoupon && pricing.subtotal > 0 && pricing.subtotal < appliedCoupon.minOrder) {
      dispatch({ type: "REMOVE_COUPON" });
      toast.info(`Coupon ${appliedCoupon.code} removed — minimum order not met.`);
    } else if (appliedCoupon && pricing.subtotal === 0) {
      dispatch({ type: "REMOVE_COUPON" });
    }
  }, [appliedCoupon, pricing.subtotal]);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [state]);

  const selectedAddress = useMemo(
    () => state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0] ?? null,
    [state.addresses, state.selectedAddressId]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      bagItems: state.bagItems,
      appliedCoupon,
      pricing,
      addresses: state.addresses,
      selectedAddress,
      lastPaymentMethod: state.lastPaymentMethod,
      lastOrder: state.lastOrder,
      wishlistIds: state.wishlistIds,
      addToBag: (productId, variantId, quantity = 1) =>
        dispatch({ type: "ADD_TO_BAG", productId, variantId, quantity }),
      updateQuantity: (productId, variantId, quantity) =>
        dispatch({ type: "UPDATE_QUANTITY", productId, variantId, quantity }),
      changeVariant: (productId, oldVariantId, newVariantId) =>
        dispatch({ type: "CHANGE_VARIANT", productId, oldVariantId, newVariantId }),
      removeFromBag: (productId, variantId) =>
        dispatch({ type: "REMOVE_FROM_BAG", productId, variantId }),
      applyCoupon: (code) => dispatch({ type: "APPLY_COUPON", code }),
      removeCoupon: () => dispatch({ type: "REMOVE_COUPON" }),
      selectAddress: (addressId) => dispatch({ type: "SELECT_ADDRESS", addressId }),
      addAddress: (addressInput) => {
        const newAddress: Address = {
          ...addressInput,
          id: `addr-${Date.now()}`,
        };
        dispatch({ type: "ADD_ADDRESS", address: newAddress });
        return newAddress;
      },
      setPaymentMethod: (method) => dispatch({ type: "SET_PAYMENT_METHOD", method }),
      completeOrder: (receipt) => dispatch({ type: "COMPLETE_ORDER", receipt }),
      clearBag: () => dispatch({ type: "CLEAR_BAG" }),
      toggleWishlist: (productId) => dispatch({ type: "TOGGLE_WISHLIST", productId }),
    }),
    [state, appliedCoupon, pricing, selectedAddress]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside <StoreProvider>");
  }
  return ctx;
}
