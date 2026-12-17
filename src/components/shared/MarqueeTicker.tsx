import { motion } from "framer-motion";
import { RotateCcw, ShieldCheck, Tag, Truck, Zap } from "lucide-react";

const ECOM_PERKS = [
  { icon: Truck, label: "FREE DELIVERY", detail: "Orders above ₹999" },
  { icon: Tag, label: "QUICK200", detail: "Flat ₹200 off on ₹1,499+" },
  { icon: Zap, label: "SAVE15", detail: "15% off up to ₹300" },
  { icon: RotateCcw, label: "7-DAY RETURNS", detail: "Easy replacement" },
  { icon: ShieldCheck, label: "WARRANTY", detail: "1-year brand cover" },
];

export function MarqueeTicker() {
  const repeated = [...ECOM_PERKS, ...ECOM_PERKS];

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-y border-border bg-secondary/70 py-2 text-foreground backdrop-blur-sm print:hidden"
    >
      <motion.div
        className="flex w-max items-center gap-6 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 30,
        }}
      >
        {repeated.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[11px] shadow-2xs"
            >
              <Icon className="size-3.5 text-primary" />
              <span className="font-bold tracking-wide text-primary">{item.label}</span>
              <span className="text-muted-foreground">· {item.detail}</span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
