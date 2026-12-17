import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import {
  ArrowUpDown,
  Briefcase,
  ChevronDown,
  Headphones,
  Keyboard,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Watch,
  Zap,
} from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductCardSkeleton } from "@/components/products/ProductCardSkeleton";
import { VariantPickerSheet } from "@/components/products/VariantPickerSheet";
import { AnimatedSearchInput } from "@/components/shared/AnimatedSearchInput";
import { Button } from "@/components/ui/button";
import {
  PRODUCTS_PAGE_SIZE,
  type SortOption,
  useInfiniteProductsQuery,
} from "@/hooks/useStoreQueries";
import type { Product } from "@/types/store";

const CATEGORIES = [
  { id: "All", label: "All", icon: Sparkles },
  { id: "Audio", label: "Audio", icon: Headphones },
  { id: "Wearables", label: "Wearables", icon: Watch },
  { id: "Charging", label: "Charging", icon: Zap },
  { id: "Peripherals", label: "Peripherals", icon: Keyboard },
  { id: "Carry", label: "Carry", icon: Briefcase },
] as const;

const PRICE_TIERS = [
  { label: "UNDER ₹999", tag: "Quick Steals", value: 999 },
  { label: "UNDER ₹1,999", tag: "Daily Drivers", value: 1999 },
  { label: "UNDER ₹4,999", tag: "Best Sellers", value: 4999 },
  { label: "UNDER ₹9,999", tag: "Pro Gear", value: 9999 },
] as const;

export function ProductListing() {
  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [priceMax, setPriceMax] = useState<number | undefined>(undefined);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isStickyPinned, setIsStickyPinned] = useState(false);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    const pinned = latest > 64;
    if (pinned !== isStickyPinned) {
      setIsStickyPinned(pinned);
    }
  });

  const [secondsLeft, setSecondsLeft] = useState(3 * 3600 + 24 * 60 + 48);
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 3 * 3600 + 24 * 60 + 48));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteProductsQuery({
    category,
    search,
    sortBy,
    priceMax,
  });

  const products = data?.pages.flatMap((p) => p.items) ?? [];
  const totalCount = data?.pages[0]?.totalCount ?? 0;
  const loadedProgress = totalCount > 0 ? Math.round((products.length / totalCount) * 100) : 0;

  const hasActiveFilters =
    category !== "All" || search.trim() !== "" || sortBy !== "featured" || priceMax !== undefined;

  const resetFilters = () => {
    setCategory("All");
    setSearch("");
    setSortBy("featured");
    setPriceMax(undefined);
  };

  return (
    <section className="mx-auto max-w-7xl px-3.5 py-3.5 sm:px-6 sm:py-6">
      {/* Sticky Transparent Glass Search Bar & Category Tabs with Framer Motion */}
      <motion.div
        animate={{
          boxShadow: isStickyPinned
            ? "0 10px 30px -10px rgba(28, 28, 28, 0.16)"
            : "0 0 0 0 rgba(0, 0, 0, 0)",
          paddingTop: isStickyPinned ? 10 : 4,
          paddingBottom: isStickyPinned ? 2 : 0,
        }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className={`sticky top-0 z-30 -mx-3.5 mb-4 px-3.5 transition-colors duration-200 sm:-mx-6 sm:px-6 ${
          isStickyPinned
            ? "border-b border-border/60 bg-background/75 backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        {/* Animated Search Bar */}
        <motion.div
          animate={{ scale: isStickyPinned ? 0.99 : 1 }}
          transition={{ duration: 0.2 }}
          className="mb-2.5"
        >
          <AnimatedSearchInput value={search} onChange={setSearch} />
        </motion.div>

        {/* Redesigned Pill Category Chips with Icons & Sliding Framer Motion Pill */}
        <div
          role="tablist"
          aria-label="Product categories"
          className="flex items-center gap-2 overflow-x-auto pb-2.5 pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <motion.button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                whileTap={{ scale: 0.94 }}
                onClick={() => setCategory(cat.id)}
                className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "text-primary-foreground"
                    : "border border-border bg-card/85 text-foreground hover:border-primary/40 hover:bg-accent"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeCategoryPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-primary shadow-sm"
                  />
                )}
                <Icon className="relative z-10 size-3.5" />
                <span className="relative z-10">{cat.label}</span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* 360px-optimized Hero Banner with Background Image */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="mb-5 overflow-hidden rounded-2xl border border-border bg-foreground text-white shadow-sm"
      >
        <div className="relative overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1600&q=80"
            alt="Curated tech essentials"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1c1c1c]/95 via-[#1c1c1c]/85 to-[#e23744]/40" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-4 px-4 py-5 text-left sm:flex-row sm:items-center sm:px-10 sm:py-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 backdrop-blur-sm">
                <span className="rounded bg-primary px-1.5 py-0.5 font-display text-[10px] font-extrabold italic text-white">
                  quickeee
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-widest text-white/90">
                  Tech. Delivered Fast.
                </span>
              </div>

              <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Mega Tech Sale · <span className="text-primary">Up to 42% Off</span>
              </h1>

              <p className="max-w-lg text-xs leading-relaxed text-white/80 sm:text-sm">
                Audio, wearables &amp; GaN charging. Free delivery above ₹999 + instant coupons.
              </p>
            </div>

            <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:flex-col sm:items-end">
              <button
                type="button"
                onClick={() => {
                  setSortBy("discount-desc");
                  setCategory("All");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-transform hover:scale-105 cursor-pointer sm:px-6 sm:py-3"
              >
                <Sparkles className="size-3.5" />
                Top Deals
              </button>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-white/85 backdrop-blur-xs sm:text-[11px]">
                Code: <strong className="font-bold text-white">SAVE15</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Compact Single-Row Live Countdown Strip */}
        <div className="flex items-center justify-between gap-2 bg-primary px-4 py-2 text-white sm:px-10 sm:py-2.5">
          <span className="truncate text-[11px] font-bold uppercase tracking-wide sm:text-xs">
            Mega Sale Live
          </span>
          <div className="flex shrink-0 items-center gap-1 text-[11px] font-bold tabular-nums sm:gap-1.5 sm:text-xs">
            <span className="rounded bg-white px-1.5 py-0.5 text-primary">02d</span>
            <span>:</span>
            <span className="rounded bg-white px-1.5 py-0.5 text-primary">{hrs}h</span>
            <span>:</span>
            <span className="rounded bg-white px-1.5 py-0.5 text-primary">{mins}m</span>
            <span>:</span>
            <span className="rounded bg-white px-1.5 py-0.5 text-primary">{secs}s</span>
          </div>
        </div>
      </motion.div>

      {/* SHOP BY PRICE */}
      <div className="mb-6">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-foreground sm:text-base">
            Shop by Price
          </h2>
          {priceMax !== undefined && (
            <button
              type="button"
              onClick={() => setPriceMax(undefined)}
              className="text-xs font-bold text-primary underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {PRICE_TIERS.map((tier) => {
            const active = priceMax === tier.value;
            return (
              <button
                key={tier.value}
                type="button"
                onClick={() => setPriceMax(active ? undefined : tier.value)}
                className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-all cursor-pointer sm:px-3 sm:py-3.5 ${
                  active
                    ? "border-primary bg-primary text-white shadow-sm"
                    : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent"
                }`}
              >
                <span
                  className={`text-[9px] font-semibold uppercase tracking-widest sm:text-[10px] ${
                    active ? "text-white/85" : "text-muted-foreground"
                  }`}
                >
                  {tier.tag}
                </span>
                <span className="mt-0.5 font-display text-xs font-extrabold tracking-tight sm:text-base">
                  {tier.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Header + 360px-friendly Sort & Filter Controls */}
      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-foreground sm:text-lg">
            {category === "All" ? "Trending Drops" : `${category}`}
          </h2>
          {!isLoading && (
            <p className="text-xs text-muted-foreground tabular-nums">
              Showing <strong className="text-foreground">{products.length}</strong> of{" "}
              <strong className="text-foreground">{totalCount}</strong>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <div className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 text-xs">
            <SlidersHorizontal className="size-3.5 shrink-0 text-muted-foreground" />
            <select
              aria-label="Filter by price"
              value={priceMax ?? ""}
              onChange={(e) =>
                setPriceMax(e.target.value ? Number(e.target.value) : undefined)
              }
              className="w-full bg-transparent font-semibold text-foreground focus:outline-none cursor-pointer"
            >
              <option value="">All prices</option>
              <option value="999">Under ₹999</option>
              <option value="1999">Under ₹1,999</option>
              <option value="4999">Under ₹4,999</option>
              <option value="9999">Under ₹9,999</option>
            </select>
          </div>

          <div className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 text-xs">
            <ArrowUpDown className="size-3.5 shrink-0 text-muted-foreground" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full bg-transparent font-semibold text-foreground focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low–High</option>
              <option value="price-desc">Price: High–Low</option>
              <option value="discount-desc">Top Discount</option>
            </select>
          </div>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="col-span-2 sm:col-span-1">
              <RotateCcw className="size-3.5" />
              Reset filters
            </Button>
          )}
        </div>
      </div>

      {/* Loading skeleton state */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          <ProductCardSkeleton count={8} />
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <Search className="size-5" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-foreground">
            No products match your filters
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Try clearing your search query or adjusting the category and price filters.
          </p>
          <Button className="mt-5" onClick={resetFilters}>
            <RotateCcw className="size-4" />
            Reset all filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectForBag={setActiveProduct}
              />
            ))}

            {isFetchingNextPage && <ProductCardSkeleton count={4} />}
          </div>

          {/* Compact Bottom Pagination Bar */}
          <div className="mt-6 flex flex-col items-center gap-2 border-t border-border/60 pt-4 text-center">
            <div className="flex w-full max-w-[200px] items-center gap-2">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={false}
                  animate={{ width: `${loadedProgress}%` }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                />
              </div>
              <span className="shrink-0 text-[10px] font-semibold text-muted-foreground tabular-nums">
                {products.length}/{totalCount}
              </span>
            </div>

            {hasNextPage ? (
              <Button
                size="sm"
                variant="outline"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
                className="h-8 rounded-full border-border px-4 text-[11px] font-bold hover:border-primary hover:bg-accent hover:text-primary"
              >
                {isFetchingNextPage ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin text-primary" />
                    Loading...
                  </>
                ) : (
                  <>
                    View More 
                    <ChevronDown className="size-3.5" />
                  </>
                )}
              </Button>
            ) : (
              totalCount > PRODUCTS_PAGE_SIZE && (
                <p className="text-[10px] font-medium text-muted-foreground">
                  All {totalCount} products loaded
                </p>
              )
            )}
          </div>
        </>
      )}

      <VariantPickerSheet
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </section>
  );
}
