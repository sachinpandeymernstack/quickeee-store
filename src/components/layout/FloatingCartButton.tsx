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
            className="flex items-center gap-2 rounded-full border border-white/15 bg-foreground/92 p-1 pr-2.5 text-white shadow-xl backdrop-blur-md sm:gap-3 sm:p-1.5 sm:pr-2"
          >
            {/* Compact Icon Circle on mobile, slightly larger on sm+ */}
            <div className="relative flex size-8 items-center justify-center rounded-full bg-primary text-white shadow-sm sm:size-10">
              <ShoppingBag className="size-3.5 sm:size-4.5" />
              {hasItems && (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-white text-[9px] font-extrabold text-foreground tabular-nums shadow-xs sm:size-4.5 sm:text-[10px]">
                  {pricing.itemCount}
                </span>
              )}
            </div>

            {hasItems ? (
              <>
                <div className="leading-tight">
                  <p className="hidden text-[10px] font-semibold uppercase tracking-wider text-white/70 tabular-nums sm:block">
                    {pricing.itemCount} {pricing.itemCount === 1 ? "item" : "items"}
                  </p>
                  <p className="font-display text-xs font-extrabold tabular-nums sm:text-sm">
                    {formatINR(pricing.subtotal)}
                  </p>
                </div>

                <span className="hidden items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-white transition-transform group-hover:bg-primary/90 sm:inline-flex">
                  Bag
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </>
            ) : (
              <span className="pr-1 text-[11px] font-bold tracking-wide sm:pr-2.5 sm:text-xs">
                Bag
              </span>
            )}
          </motion.div>
        </Link>
      </motion.div>
    </AnimatePresence>
  );
}
