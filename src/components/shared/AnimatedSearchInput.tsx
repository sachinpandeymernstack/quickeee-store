import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

const SEARCH_SUGGESTIONS = [
  'Search for "Buds Air 6 Pro"',
  'Search for "65W GaN Charger"',
  'Search for "CMF Watch Pro 2"',
  'Search for "Keychron K2 Pro"',
  'Search for "Sony ANC Headphones"',
  'Search for "Braided USB-C Cable"',
];

interface AnimatedSearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function AnimatedSearchInput({ value, onChange }: AnimatedSearchInputProps) {
  const [index, setIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (value.trim() !== "" || isFocused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SEARCH_SUGGESTIONS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [value, isFocused]);

  const showAnimatedPlaceholder = value === "" && !isFocused;

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-primary" />

      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={isFocused ? "Type product, brand, or category..." : ""}
        aria-label="Search products"
        className="h-10.5 rounded-xl border-border/80 bg-card/85 pl-10 pr-9 text-sm shadow-2xs backdrop-blur-md sm:h-11"
      />

      {showAnimatedPlaceholder && (
        <div className="pointer-events-none absolute inset-y-0 left-10 right-9 flex items-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.span
              key={SEARCH_SUGGESTIONS[index]}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="truncate text-sm text-muted-foreground"
            >
              {SEARCH_SUGGESTIONS[index]}
            </motion.span>
          </AnimatePresence>
        </div>
      )}

      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
