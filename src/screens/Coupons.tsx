import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Lock,
  Sparkles,
  Tag,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useStore } from "@/context/StoreContext";
import { useCouponsQuery, validateCouponCode } from "@/hooks/useStoreQueries";
import { formatINR } from "@/utils/currency";

export function Coupons() {
  const navigate = useNavigate();
  const { pricing, appliedCoupon, applyCoupon } = useStore();
  const { data, isLoading } = useCouponsQuery(pricing.subtotal);

  const [manualCode, setManualCode] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);

  const handleApply = (code: string) => {
    applyCoupon(code);
    toast.success(`Coupon ${code} applied!`);
    navigate("/bag");
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateCouponCode(manualCode, pricing.subtotal);
    if (!result.ok) {
      setManualError(result.error);
      return;
    }
    setManualError(null);
    handleApply(result.coupon.code);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Copied ${code}`);
    } catch {
      toast.info(`Code: ${code}`);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <Link
            to="/bag"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to Bag
          </Link>
          <p className="mt-2 text-xs font-bold uppercase tracking-widest text-primary">
            Coupons &amp; Deals
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Apply a Coupon
          </h1>
        </div>

        <div className="rounded-xl border border-border bg-card px-3.5 py-2 text-right">
          <p className="text-[11px] font-medium text-muted-foreground">Bag subtotal</p>
          <p className="font-display text-base font-extrabold tabular-nums">
            {formatINR(pricing.subtotal)}
          </p>
        </div>
      </div>

      {/* Manual Code Entry */}
      <Card className="mb-8">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={handleManualSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <Input
                value={manualCode}
                onChange={(e) => {
                  setManualCode(e.target.value.toUpperCase());
                  if (manualError) setManualError(null);
                }}
                placeholder="Enter coupon code (e.g. QUICK200, SAVE15)"
                aria-label="Coupon code"
                className="uppercase tracking-wider font-semibold"
              />
              {manualError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                  {manualError}
                </p>
              )}
            </div>
            <Button type="submit" className="sm:w-32">
              Apply Code
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Available Coupons */}
          <div>
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
              <Tag className="size-4 text-primary" />
              Available for you ({data?.available.length ?? 0})
            </h2>

            {data?.available.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-6 text-center text-sm text-muted-foreground">
                  {pricing.subtotal === 0
                    ? "Add items to your bag to unlock coupons."
                    : "No coupons unlocked at this subtotal yet. Check the offers below to see how close you are!"}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {data?.available.map(({ coupon, estimatedSavings, isBestOffer }, idx) => {
                  const isApplied = appliedCoupon?.code === coupon.code;
                  const isExpanded = expandedCode === coupon.code;

                  return (
                    <motion.div
                      key={coupon.code}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: idx * 0.05 }}
                    >
                      <Card
                        className={isApplied ? "border-primary bg-accent/50" : ""}
                      >
                      <CardContent className="p-4 sm:p-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-lg border border-dashed border-primary/50 bg-accent px-2.5 py-1 font-mono text-xs font-extrabold tracking-wider text-accent-foreground">
                                {coupon.code}
                              </span>
                              <button
                                type="button"
                                aria-label={`Copy ${coupon.code}`}
                                onClick={() => handleCopyCode(coupon.code)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                              >
                                <Copy className="size-3" />
                                Copy
                              </button>
                              {isBestOffer && (
                                <Badge variant="success" className="gap-1">
                                  <Sparkles className="size-3" />
                                  Best offer
                                </Badge>
                              )}
                            </div>

                            <h3 className="font-display text-base font-bold text-foreground">
                              {coupon.title} ·{" "}
                              <span className="text-primary tabular-nums">
                                Save {formatINR(estimatedSavings)}
                              </span>
                            </h3>
                            <p className="text-xs text-muted-foreground">{coupon.description}</p>
                            <p className="text-[11px] text-muted-foreground">
                              Min. order {formatINR(coupon.minOrder)} · Expires {coupon.expiry}
                            </p>
                          </div>

                          <div className="shrink-0">
                            {isApplied ? (
                              <Button variant="secondary" disabled className="w-full sm:w-auto">
                                <Check className="size-4 text-primary" />
                                Applied
                              </Button>
                            ) : (
                              <Button
                                onClick={() => handleApply(coupon.code)}
                                className="w-full sm:w-auto"
                              >
                                Apply
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Expandable Terms */}
                        <div className="mt-3 border-t border-border/70 pt-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCode(isExpanded ? null : coupon.code)
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            {isExpanded ? (
                              <>
                                Hide terms <ChevronUp className="size-3.5" />
                              </>
                            ) : (
                              <>
                                View terms <ChevronDown className="size-3.5" />
                              </>
                            )}
                          </button>
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.ul
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25, ease: "easeOut" }}
                                className="mt-2 list-disc space-y-1 overflow-hidden pl-4 text-xs text-muted-foreground"
                              >
                                {coupon.terms.map((term) => (
                                  <li key={term}>{term}</li>
                                ))}
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </div>
                      </CardContent>
                    </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Unavailable Coupons */}
          {(data?.unavailable.length ?? 0) > 0 && (
            <div>
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-muted-foreground">
                <Lock className="size-4" />
                Unavailable ({data?.unavailable.length ?? 0})
              </h2>

              <div className="space-y-3">
                {data?.unavailable.map(({ coupon, unavailableReason }) => (
                  <Card key={coupon.code} className="bg-secondary/40 opacity-80">
                    <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg border border-dashed border-border bg-card px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-muted-foreground">
                            {coupon.code}
                          </span>
                          <Badge variant="outline" className="text-primary border-primary/30 bg-accent">
                            {unavailableReason}
                          </Badge>
                        </div>
                        <h3 className="font-display text-sm font-bold text-foreground">
                          {coupon.title}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {coupon.description} (Min. order {formatINR(coupon.minOrder)} · Expires{" "}
                          {coupon.expiry})
                        </p>
                      </div>

                      <Button variant="outline" size="sm" disabled className="shrink-0">
                        Locked
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
