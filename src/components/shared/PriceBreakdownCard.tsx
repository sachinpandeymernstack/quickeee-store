import { Sparkles } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import type { Coupon, PricingBreakdown } from "@/types/store";
import { formatINR } from "@/utils/currency";

interface PriceBreakdownCardProps {
  pricing: PricingBreakdown;
  appliedCoupon: Coupon | null;
  compact?: boolean;
}

export function PriceBreakdownCard({
  pricing,
  appliedCoupon,
  compact = false,
}: PriceBreakdownCardProps) {
  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-center justify-between text-muted-foreground">
        <span>Total MRP ({pricing.itemCount} {pricing.itemCount === 1 ? "item" : "items"})</span>
        <span className="tabular-nums text-foreground">{formatINR(pricing.totalMrp)}</span>
      </div>

      <div className="flex items-center justify-between text-muted-foreground">
        <span>Product discount</span>
        <span className="tabular-nums font-semibold text-primary">
          -{formatINR(pricing.productDiscount)}
        </span>
      </div>

      <div className="flex items-center justify-between text-muted-foreground">
        <span>
          Coupon discount
          {appliedCoupon ? (
            <span className="ml-1.5 rounded bg-accent px-1.5 py-0.5 text-[11px] font-bold text-primary">
              {appliedCoupon.code}
            </span>
          ) : null}
        </span>
        <span
          className={`tabular-nums font-semibold ${
            pricing.couponDiscount > 0 ? "text-primary" : "text-muted-foreground"
          }`}
        >
          {pricing.couponDiscount > 0 ? `-${formatINR(pricing.couponDiscount)}` : "₹0"}
        </span>
      </div>

      <div className="flex items-center justify-between text-muted-foreground">
        <span>Delivery fee</span>
        {pricing.deliveryFee === 0 ? (
          <span className="font-bold text-primary">FREE</span>
        ) : (
          <span className="tabular-nums text-foreground">{formatINR(pricing.deliveryFee)}</span>
        )}
      </div>

      <Separator />

      <div className="flex items-center justify-between text-base font-extrabold text-foreground">
        <span className="font-display">Amount payable</span>
        <span className="font-display text-lg tabular-nums">{formatINR(pricing.amountPayable)}</span>
      </div>

      {!compact && pricing.totalSavings > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-accent px-3 py-2 text-xs font-semibold text-primary">
          <Sparkles className="size-3.5 shrink-0 text-primary" />
          <span>You&apos;re saving {formatINR(pricing.totalSavings)} on this order!</span>
        </div>
      )}
    </div>
  );
}
