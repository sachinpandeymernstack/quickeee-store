import { motion } from "framer-motion";
import { Heart, Plus, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types/store";
import { formatINR } from "@/utils/currency";

interface ProductCardProps {
  product: Product;
  onSelectForBag: (product: Product) => void;
}

export function ProductCard({ product, onSelectForBag }: ProductCardProps) {
  const navigate = useNavigate();
  const { wishlistIds, toggleWishlist } = useStore();
  const isWishlisted = wishlistIds.includes(product.id);
  const productUrl = `/product/${product.id}?variant=${product.variants[0]?.id ?? ""}`;

  const handleCardClick = () => {
    navigate(productUrl);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      onClick={handleCardClick}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick();
        }
      }}
      className="group flex cursor-pointer flex-row overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-col"
    >
      {/* Image container */}
      <div className="relative w-32 shrink-0 overflow-hidden bg-secondary sm:w-full sm:aspect-[4/4.2]">
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top-left Cranberry discount badge */}
        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-2.5 sm:top-2.5">
          <span className="rounded bg-primary px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary-foreground shadow-2xs sm:rounded-md sm:px-2 sm:text-[10px]">
            {product.discountPercent}% OFF
          </span>
          {product.badge && (
            <span className="hidden rounded-md bg-foreground/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-background backdrop-blur-xs sm:inline-block">
              {product.badge}
            </span>
          )}
        </div>

        {/* Wishlist heart (desktop overlay) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className="absolute right-2 top-2 hidden size-8 items-center justify-center rounded-full bg-white/95 text-foreground shadow-xs backdrop-blur-xs transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer sm:flex"
        >
          <Heart
            className={`size-4 transition-colors ${
              isWishlisted ? "fill-primary text-primary" : "text-muted-foreground"
            }`}
          />
        </button>

        {/* Bottom-left rating pill (sm+) */}
        <div className="absolute bottom-2.5 left-2.5 hidden items-center gap-1 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-foreground shadow-2xs backdrop-blur-xs tabular-nums sm:inline-flex">
          <Star className="size-3 fill-primary text-primary" />
          {product.rating.toFixed(1)}
        </div>
      </div>

      {/* Details */}
      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-[11px]">
            {product.brand}
          </p>
          <div className="flex items-center gap-2 sm:hidden">
            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-foreground tabular-nums">
              <Star className="size-3 fill-primary text-primary" />
              {product.rating.toFixed(1)}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className="p-0.5 cursor-pointer"
            >
              <Heart
                className={`size-3.5 ${
                  isWishlisted ? "fill-primary text-primary" : "text-muted-foreground"
                }`}
              />
            </button>
          </div>
        </div>

        <h2 className="mt-0.5 line-clamp-1 font-display text-sm font-bold text-foreground group-hover:text-primary sm:text-base">
          {product.name}
        </h2>

        <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground sm:hidden">
          {product.description}
        </p>

        {/* Variant swatches */}
        <div className="mt-1.5 flex items-center gap-1.5 sm:mt-2">
          {product.variants.map((variant) => (
            <span
              key={variant.id}
              title={variant.label}
              className="size-2.5 rounded-full border border-black/15 sm:size-3"
              style={{ backgroundColor: variant.colorHex ?? "#d4d4d8" }}
            />
          ))}
          <span className="ml-0.5 text-[10px] text-muted-foreground sm:text-[11px]">
            {product.variants.length} options
          </span>
        </div>

        {/* Price + Add CTA */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 sm:flex-col sm:items-stretch sm:pt-3">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="font-display text-base font-extrabold text-foreground tabular-nums sm:text-lg">
              {formatINR(product.price)}
            </span>
            <span className="text-[11px] text-muted-foreground line-through tabular-nums sm:text-xs">
              {formatINR(product.mrp)}
            </span>
          </div>

          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onSelectForBag(product);
            }}
            className="h-8 shrink-0 rounded-lg bg-primary px-3 text-[11px] font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90 sm:h-9 sm:w-full sm:text-xs"
          >
            <Plus className="size-3.5 sm:hidden" />
            <span>Add</span>
            <span className="hidden sm:inline"> to Bag</span>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
