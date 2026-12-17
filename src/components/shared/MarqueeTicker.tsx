import { motion } from "framer-motion";
import { RotateCcw, ShieldCheck, Tag, Truck, Zap } from "lucide-react";

const ECOM_ANNOUNCEMENTS = [
  { icon: Truck, text: "Free Express Delivery above ₹999", highlight: "FREE SHIPPING" },
  { icon: Tag, text: "Flat ₹200 Off on ₹1,499+ · Code: QUICK200", highlight: "QUICK200" },
  { icon: Zap, text: "15% Off up to ₹300 · Code: SAVE15", highlight: "MEGA DEAL" },
  { icon: RotateCcw, text: "7-Day Hassle-Free Replacement", highlight: "EASY RETURNS" },
  { icon: ShieldCheck, text: "1-Year Official Brand Warranty", highlight: "100% GENUINE" },
];

export function MarqueeTicker() {
  const repeated = [...ECOM_ANNOUNCEMENTS, ...ECOM_ANNOUNCEMENTS];

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-b border-border bg-foreground py-2 text-[11px] font-medium text-white"
    >
      <motion.div
        className="flex w-max items-center gap-7 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 28,
        }}
      >
        {repeated.map((item, idx) => {
          const Icon = item.icon;
          return (
            <span key={idx} className="inline-flex items-center gap-2">
              <span className="rounded bg-primary px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                {item.highlight}
              </span>
              <Icon className="size-3.5 text-primary" />
              <span className="text-white/90">{item.text}</span>
              <span className="ml-3 text-white/25">•</span>
            </span>
          );
        })}
      </motion.div>
    </div>
  );
}
