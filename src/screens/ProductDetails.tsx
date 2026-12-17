import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Heart,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  Zap,
} from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { QuantityStepper } from "@/components/shared/QuantityStepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";
import { formatINR } from "@/utils/currency";
import { getVariantPricing } from "@/utils/pricing";

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToBag, wishlistIds, toggleWishlist } = useStore();

  const product = useMemo(() => PRODUCTS.find((p) => p.id === id) ?? null, [id]);

  if (!product) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-extrabold text-foreground">Product not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The product you&apos;re looking for doesn&apos;t exist or was removed.
        </p>
        <Button asChild className="mt-6">
          <Link to="/">
            <ArrowLeft className="size-4" />
            Back to shopping
          </Link>
        </Button>
      </section>
    );
  }

  const requestedVariant = searchParams.get("variant") ?? "";
  const validVariant =
    product.variants.find((v) => v.id === requestedVariant) ?? product.variants[0];

  const rawQty = Number(searchParams.get("qty") ?? "1");
  const quantity = Number.isFinite(rawQty) && rawQty >= 1 ? Math.floor(rawQty) : 1;

  const { variant, unitPrice, unitMrp } = getVariantPricing(product, validVariant.id);
  const isWishlisted = wishlistIds.includes(product.id);

  const updateUrlParams = (nextVariantId: string, nextQty: number) => {
    setSearchParams(
      {
        variant: nextVariantId,
        qty: String(Math.max(1, nextQty)),
      },
      { replace: true }
    );
  };

  const handleAddToBag = () => {
    addToBag(product.id, variant.id, quantity);
    toast.success(`Added ${product.name} (${variant.label}) to bag`);
  };

  const handleBuyNow = () => {
    addToBag(product.id, variant.id, quantity);
    navigate("/bag");
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied to clipboard");
    } catch {
      toast.info("Share this URL from your address bar");
    }
  };

  const relatedProducts = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, 4);

  return (
    <section className="mx-auto max-w-7xl px-3.5 py-4 sm:px-6 sm:py-8">
      {/* Top Action Bar: Back + Breadcrumb + Share */}
      <div className="mb-4 flex items-center justify-between gap-2 sm:mb-6">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 font-semibold text-foreground hover:bg-secondary cursor-pointer"
          >
            <ArrowLeft className="size-3.5" />
            Back
          </button>
          <span className="hidden sm:inline">/</span>
          <Link to="/" className="hidden font-semibold hover:text-foreground sm:inline">
            {product.category}
          </Link>
          <span className="hidden sm:inline">/</span>
          <span className="hidden truncate font-semibold text-foreground sm:inline">
            {product.name}
          </span>
        </div>

        <button
          type="button"
          onClick={handleShare}
          aria-label="Share product link"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer"
        >
          <Share2 className="size-3.5" />
          <span className="hidden sm:inline">Share</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10 lg:items-start">
        {/* Left: Product Visual Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="relative overflow-hidden rounded-2xl border border-border bg-secondary lg:sticky lg:top-6 lg:col-span-6"
        >
          <div className="aspect-[4/3.6] sm:aspect-square">
            <img
              src={product.image}
              alt={`${product.brand} ${product.name}`}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
            <span className="rounded-md bg-primary px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-xs">
              {product.discountPercent}% OFF
            </span>
            {product.badge && (
              <span className="rounded-md bg-foreground px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-background">
                {product.badge}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute right-3.5 top-3.5 flex size-10 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform hover:scale-105 cursor-pointer"
          >
            <Heart
              className={`size-5 ${isWishlisted ? "fill-primary text-primary" : "text-muted-foreground"}`}
            />
          </button>
        </motion.div>

        {/* Right: Info, Variants, Offers & Actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.05 }}
          className="space-y-5 lg:col-span-6"
        >
          {/* Title & Rating */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-bold uppercase tracking-widest text-foreground">
                {product.brand} · {product.category}
              </span>
              <Badge variant="secondary" className="gap-1 tabular-nums">
                <Star className="size-3.5 fill-primary text-primary" />
                {product.rating.toFixed(1)} ({product.ratingCount.toLocaleString("en-IN")})
              </Badge>
            </div>

            <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </div>

          {/* Pricing Card */}
          <div className="rounded-2xl border border-border bg-secondary/60 p-4">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-3xl font-extrabold text-foreground tabular-nums">
                {formatINR(unitPrice)}
              </span>
              <span className="text-base text-muted-foreground line-through tabular-nums">
                {formatINR(unitMrp)}
              </span>
              <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-primary">
                Save {formatINR(unitMrp - unitPrice)} ({product.discountPercent}% off)
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Inclusive of all taxes · Free delivery above ₹999
            </p>
          </div>

          {/* Coupon Teaser Strip */}
          <Link
            to="/coupons"
            className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-primary/40 bg-accent/60 px-3.5 py-2.5 text-xs transition-colors hover:bg-accent"
          >
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <Tag className="size-4 shrink-0 text-primary" />
              <span>
                Extra savings: Use <strong className="text-primary">SAVE15</strong> or{" "}
                <strong className="text-primary">QUICK200</strong>
              </span>
            </div>
            <span className="shrink-0 font-bold text-primary">View offers →</span>
          </Link>

          {/* Variant Selector (synced to URL ?variant=...) */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Choose Variant: <span className="text-foreground">{variant.label}</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const isSelected = v.id === variant.id;
                return (
                  <motion.button
                    key={v.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => updateUrlParams(v.id, quantity)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 sm:py-2.5 sm:text-sm ${
                      isSelected
                        ? "border-primary bg-accent text-primary shadow-2xs"
                        : "border-border bg-card text-foreground hover:bg-secondary"
                    }`}
                  >
                    {v.colorHex && (
                      <span
                        className="size-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: v.colorHex }}
                      />
                    )}
                    <span>{v.label}</span>
                    {v.priceDelta ? (
                      <span className="text-[11px] opacity-80 tabular-nums">
                        (+{formatINR(v.priceDelta)})
                      </span>
                    ) : null}
                    {isSelected && <Check className="size-3.5 text-primary" />}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Quantity + CTAs */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Quantity
              </span>
              <QuantityStepper
                quantity={quantity}
                min={1}
                itemLabel={product.name}
                onDecrement={() => updateUrlParams(variant.id, Math.max(1, quantity - 1))}
                onIncrement={() => updateUrlParams(variant.id, quantity + 1)}
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
              <Button
                size="lg"
                onClick={handleAddToBag}
                className="h-12 bg-primary text-xs font-bold uppercase tracking-wider text-white hover:bg-primary/90 sm:text-sm"
              >
                <ShoppingBag className="size-4" />
                Add to Bag · {formatINR(unitPrice * quantity)}
              </Button>
              <Button
                size="lg"
                onClick={handleBuyNow}
                className="h-12 bg-foreground text-xs font-bold uppercase tracking-wider text-background hover:bg-foreground/90 sm:text-sm"
              >
                <Zap className="size-4" />
                Buy Now
              </Button>
            </div>
          </div>

          <Separator />

          {/* Delivery & Trust Perks */}
          <div className="grid grid-cols-3 gap-2 text-[11px] text-muted-foreground sm:gap-3 sm:text-xs">
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card p-3 text-center sm:flex-row sm:text-left">
              <Truck className="size-4 shrink-0 text-primary" />
              <span>Free delivery ₹999+</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card p-3 text-center sm:flex-row sm:text-left">
              <RotateCcw className="size-4 shrink-0 text-primary" />
              <span>7-day returns</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card p-3 text-center sm:flex-row sm:text-left">
              <ShieldCheck className="size-4 shrink-0 text-primary" />
              <span>1-yr warranty</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-10 border-t border-border pt-7 sm:mt-12 sm:pt-8">
          <h2 className="mb-4 font-display text-base font-extrabold uppercase tracking-wider sm:text-lg">
            More in {product.category}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                to={`/product/${rel.id}?variant=${rel.variants[0]?.id ?? ""}`}
                className="group overflow-hidden rounded-xl border border-border bg-card p-2.5 transition-all hover:border-primary/40 hover:shadow-sm sm:p-3"
              >
                <div className="aspect-square overflow-hidden rounded-lg bg-secondary">
                  <img
                    src={rel.image}
                    alt={rel.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {rel.brand}
                </p>
                <p className="truncate font-display text-xs font-bold text-foreground group-hover:text-primary sm:text-sm">
                  {rel.name}
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-display text-sm font-extrabold tabular-nums">
                    {formatINR(rel.price)}
                  </span>
                  <span className="text-[11px] text-muted-foreground line-through tabular-nums">
                    {formatINR(rel.mrp)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
