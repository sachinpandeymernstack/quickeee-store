import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, ShoppingBag, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { VariantPickerSheet } from "@/components/products/VariantPickerSheet";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";
import type { Product } from "@/types/store";
import { formatINR } from "@/utils/currency";

export function Wishlist() {
  const { wishlistIds, toggleWishlist } = useStore();
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const wishlistProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  const handleRemove = (product: Product) => {
    toggleWishlist(product.id);
    toast(`Removed ${product.name} from wishlist`, {
      action: {
        label: "Undo",
        onClick: () => toggleWishlist(product.id),
      },
    });
  };

  if (wishlistProducts.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-accent text-primary">
            <Heart className="size-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">
            Your wishlist is empty
          </h1>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Tap the heart icon on any product or move items from your bag to save them here for
            later.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/">
              Explore products
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Saved For Later
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Your Wishlist ({wishlistProducts.length})
          </h1>
        </div>

        <Link
          to="/"
          className="text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          + Browse more
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence initial={false}>
          {wishlistProducts.map((product) => {
            const productUrl = `/product/${product.id}?variant=${product.variants[0]?.id ?? ""}`;
            return (
              <motion.article
                key={product.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="group flex flex-row overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-foreground/25 hover:shadow-md sm:flex-col"
              >
                <div className="relative w-32 shrink-0 overflow-hidden bg-secondary sm:w-full sm:aspect-[4/4.2]">
                  <Link to={productUrl} className="block h-full w-full">
                    <img
                      src={product.image}
                      alt={`${product.brand} ${product.name}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <span className="absolute left-2 top-2 rounded bg-primary px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary-foreground sm:left-2.5 sm:top-2.5 sm:rounded-md sm:px-2 sm:text-[10px]">
                    {product.discountPercent}% OFF
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-[11px]">
                      {product.brand}
                    </p>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-foreground tabular-nums">
                      <Star className="size-3 fill-primary text-primary" />
                      {product.rating.toFixed(1)}
                    </span>
                  </div>

                  <Link to={productUrl} className="mt-0.5 block">
                    <h2 className="line-clamp-1 font-display text-sm font-bold text-foreground hover:text-primary sm:text-base">
                      {product.name}
                    </h2>
                  </Link>

                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-base font-extrabold text-foreground tabular-nums sm:text-lg">
                      {formatINR(product.price)}
                    </span>
                    <span className="text-xs text-muted-foreground line-through tabular-nums">
                      {formatINR(product.mrp)}
                    </span>
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-3">
                    <Button
                      size="sm"
                      onClick={() => setActiveProduct(product)}
                      className="h-9 flex-1 rounded-lg bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                    >
                      <ShoppingBag className="size-3.5" />
                      Move to Bag
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={`Remove ${product.name} from wishlist`}
                      onClick={() => handleRemove(product)}
                      className="h-9 w-9 shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>

      <VariantPickerSheet
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </section>
  );
}
