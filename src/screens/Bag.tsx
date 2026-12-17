import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Heart,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { PriceBreakdownCard } from "@/components/shared/PriceBreakdownCard";
import { QuantityStepper } from "@/components/shared/QuantityStepper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";
import { formatINR } from "@/utils/currency";
import { FREE_DELIVERY_THRESHOLD, getVariantPricing } from "@/utils/pricing";

export function Bag() {
  const navigate = useNavigate();
  const {
    bagItems,
    appliedCoupon,
    pricing,
    addToBag,
    updateQuantity,
    changeVariant,
    removeFromBag,
    removeCoupon,
    toggleWishlist,
    wishlistIds,
  } = useStore();

  const handleRemoveWithUndo = (
    productId: string,
    variantId: string,
    productName: string,
    quantity: number
  ) => {
    removeFromBag(productId, variantId);
    toast(`Removed ${productName} from bag`, {
      action: {
        label: "Undo",
        onClick: () => addToBag(productId, variantId, quantity),
      },
    });
  };

  const handleMoveToWishlist = (productId: string, variantId: string, productName: string) => {
    if (!wishlistIds.includes(productId)) {
      toggleWishlist(productId);
    }
    removeFromBag(productId, variantId);
    toast.success(`Moved ${productName} to wishlist`);
  };

  if (bagItems.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-accent text-primary">
            <ShoppingBag className="size-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">
            Your bag is empty
          </h1>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Looks like you haven&apos;t added any gear yet. Explore our catalogue and pick something
            you love.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/">
              Back to shopping
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  const deliveryProgress = Math.min(
    100,
    Math.round((pricing.subtotal / (FREE_DELIVERY_THRESHOLD + 1)) * 100)
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Shopping Bag
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Your Bag ({pricing.itemCount} {pricing.itemCount === 1 ? "item" : "items"})
          </h1>
        </div>
        <Link
          to="/"
          className="text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          + Add more items
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Delivery Banner + Items */}
        <div className="space-y-4 lg:col-span-8">
          {/* Free Delivery Progress */}
          <Card className="border-border bg-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-2.5 text-sm font-medium">
                <Truck className="size-4.5 shrink-0 text-primary" />
                {pricing.amountForFreeDelivery > 0 ? (
                  <span>
                    Add{" "}
                    <strong className="font-bold text-foreground tabular-nums">
                      {formatINR(pricing.amountForFreeDelivery)}
                    </strong>{" "}
                    more for <strong className="text-primary">FREE delivery</strong>
                  </span>
                ) : (
                  <span className="font-semibold text-primary">
                    Yay! You&apos;ve unlocked FREE delivery on this order.
                  </span>
                )}
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${deliveryProgress}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Bag items */}
          <AnimatePresence initial={false}>
            {bagItems.map((item) => {
              const product = PRODUCTS.find((p) => p.id === item.productId);
              if (!product) return null;
              const { variant, unitPrice, unitMrp } = getVariantPricing(product, item.variantId);

              return (
                <motion.div
                  key={`${item.productId}-${item.variantId}`}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card
                    role="link"
                    tabIndex={0}
                    onClick={() =>
                      navigate(`/product/${item.productId}?variant=${variant.id}&qty=${item.quantity}`)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(`/product/${item.productId}?variant=${variant.id}&qty=${item.quantity}`);
                      }
                    }}
                    className="group cursor-pointer overflow-hidden transition-all hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <CardContent className="p-3.5 sm:p-5">
                      <div className="flex gap-3 sm:gap-4">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="size-20 shrink-0 rounded-xl border border-border bg-secondary object-cover sm:size-28"
                        />

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground sm:text-[11px]">
                                {product.brand}
                              </p>
                              <h2 className="truncate font-display text-sm font-bold text-foreground group-hover:text-primary sm:text-lg">
                                {product.name}
                              </h2>
                            </div>

                            <div className="flex items-baseline gap-2 sm:block sm:shrink-0 sm:text-right">
                              <p className="font-display text-base font-extrabold text-foreground tabular-nums sm:text-lg">
                                {formatINR(unitPrice * item.quantity)}
                              </p>
                              {unitMrp > unitPrice && (
                                <p className="text-xs text-muted-foreground line-through tabular-nums">
                                  {formatINR(unitMrp * item.quantity)}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Variant switcher + Quantity stepper */}
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="mt-3 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2">
                              <label
                                htmlFor={`variant-${item.productId}-${item.variantId}`}
                                className="text-xs text-muted-foreground"
                              >
                                Variant:
                              </label>
                              <select
                                id={`variant-${item.productId}-${item.variantId}`}
                                value={variant.id}
                                onChange={(e) =>
                                  changeVariant(item.productId, item.variantId, e.target.value)
                                }
                                className="rounded-lg border border-border bg-secondary/60 px-2.5 py-1 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                              >
                                {product.variants.map((v) => (
                                  <option key={v.id} value={v.id}>
                                    {v.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <QuantityStepper
                              quantity={item.quantity}
                              min={0}
                              itemLabel={product.name}
                              onDecrement={() =>
                                updateQuantity(item.productId, item.variantId, item.quantity - 1)
                              }
                              onIncrement={() =>
                                updateQuantity(item.productId, item.variantId, item.quantity + 1)
                              }
                            />
                          </div>

                          {/* Item actions */}
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="mt-3 flex items-center gap-4 border-t border-border/70 pt-2.5 text-xs"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveWithUndo(
                                  item.productId,
                                  item.variantId,
                                  product.name,
                                  item.quantity
                                )
                              }
                              className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-destructive cursor-pointer"
                            >
                              <Trash2 className="size-3.5" />
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleMoveToWishlist(item.productId, item.variantId, product.name)
                              }
                              className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              <Heart className="size-3.5" />
                              Move to wishlist
                            </button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Right: Coupons + Price Breakdown */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
          {/* Coupons Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Tag className="size-4 text-primary" />
                Coupons & Offers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {appliedCoupon ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/25 bg-accent px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-extrabold text-foreground">
                      {appliedCoupon.code} applied
                    </p>
                    <p className="text-xs text-primary">
                      Saving {formatINR(pricing.couponDiscount)} on this bag
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove coupon"
                    onClick={removeCoupon}
                    className="rounded-full p-1 text-primary hover:bg-primary/10 cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Have a promo code or want to check available deals?
                </p>
              )}

              <Button asChild variant="outline" className="w-full justify-between">
                <Link to="/coupons">
                  <span>{appliedCoupon ? "Change coupon" : "Browse & apply coupons"}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Price Breakdown Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Price Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <PriceBreakdownCard pricing={pricing} appliedCoupon={appliedCoupon} />

              <Button
                size="lg"
                className="w-full"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
                <ArrowRight className="size-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
