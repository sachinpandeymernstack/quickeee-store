import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/utils/currency";

export function FloatingCartButton() {
  const { pricing } = useStore();
  const location = useLocation();

  if (["/bag", "/checkout", "/success"].includes(location.pathname)) {
    return null;
  }

  const hasItems = pricing.itemCount > 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.92 }}
        transition={{ type: "spring", stiffness: 340, damping: 24 }}
        className="fixed bottom-6 right-6 z-40 hidden md:block"
      >
        <Link
          to="/bag"
          aria-label={`Open bag with ${pricing.itemCount} items`}
          className="group block rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <motion.div
            key={pricing.itemCount}
            initial={hasItems ? { scale: 0.95 } : false}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 450, damping: 20 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="flex items-center gap-3 rounded-full border border-border bg-card/95 p-1.5 pr-2 text-foreground shadow-2xl backdrop-blur-md"
          >
            {/* Icon Circle */}
            <div className="relative flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
              <ShoppingBag className="size-4.5" />
              {hasItems && (
                <span className="absolute -right-1 -top-1 flex size-4.5 items-center justify-center rounded-full border border-border bg-foreground text-[10px] font-extrabold text-background tabular-nums shadow-xs">
                  {pricing.itemCount}
                </span>
              )}
            </div>

            {hasItems ? (
              <>
                <div className="leading-tight">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground tabular-nums">
                    {pricing.itemCount} {pricing.itemCount === 1 ? "item" : "items"}
                  </p>
                  <p className="font-display text-sm font-extrabold text-foreground tabular-nums">
                    {formatINR(pricing.subtotal)}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground transition-transform group-hover:bg-primary/90">
                  Bag
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </>
            ) : (
              <span className="pr-2.5 text-xs font-bold tracking-wide text-foreground">
                Bag
              </span>
            )}
          </motion.div>
        </Link>
      </motion.div>
    </AnimatePresence>
  );
}
