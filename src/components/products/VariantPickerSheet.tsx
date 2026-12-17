import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { QuantityStepper } from "@/components/shared/QuantityStepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types/store";
import { formatINR } from "@/utils/currency";
import { getVariantPricing } from "@/utils/pricing";

interface VariantPickerSheetProps {
  product: Product | null;
  onClose: () => void;
}

export function VariantPickerSheet({ product, onClose }: VariantPickerSheetProps) {
  const { addToBag } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? "");
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const { variant, unitPrice, unitMrp } = getVariantPricing(product, selectedVariantId);
  const totalForSelection = unitPrice * quantity;

  const handleConfirm = () => {
    addToBag(product.id, variant.id, quantity);
    toast.success(`Added ${product.name} (${variant.label}) to bag`);
    onClose();
  };

  return (
    <Sheet open={Boolean(product)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="mx-auto max-w-xl sm:rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>Choose your variant</SheetTitle>
        </SheetHeader>

        <div className="mt-4 flex gap-4">
          <img
            src={product.image}
            alt={product.name}
            className="size-20 shrink-0 rounded-xl border border-border object-cover bg-secondary"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {product.brand}
            </p>
            <h3 className="truncate font-display text-base font-bold text-foreground">
              {product.name}
            </h3>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-lg font-extrabold text-foreground tabular-nums">
                {formatINR(unitPrice)}
              </span>
              <span className="text-xs text-muted-foreground line-through tabular-nums">
                {formatINR(unitMrp)}
              </span>
              <Badge variant="accent">{product.discountPercent}% off</Badge>
            </div>
          </div>
        </div>

        {/* Variant options */}
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Option: <span className="text-foreground">{variant.label}</span>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const isSelected = v.id === variant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isSelected
                      ? "border-primary bg-accent text-accent-foreground shadow-2xs"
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
                    <span className="text-xs text-muted-foreground tabular-nums">
                      (+{formatINR(v.priceDelta)})
                    </span>
                  ) : null}
                  {isSelected && <Check className="size-3.5 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity + Confirm */}
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-4">
          <QuantityStepper
            quantity={quantity}
            min={1}
            itemLabel={product.name}
            onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
            onIncrement={() => setQuantity((q) => q + 1)}
          />

          <Button size="lg" className="flex-1" onClick={handleConfirm}>
            <ShoppingBag className="size-4" />
            Add to Bag · {formatINR(totalForSelection)}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
