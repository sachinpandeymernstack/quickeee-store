import { Minus, Plus } from "lucide-react";

interface QuantityStepperProps {
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
  min?: number;
  itemLabel?: string;
}

export function QuantityStepper({
  quantity,
  onDecrement,
  onIncrement,
  min = 1,
  itemLabel = "item",
}: QuantityStepperProps) {
  return (
    <div className="flex items-center gap-1 rounded-xl border border-border bg-secondary/50 p-1">
      <button
        type="button"
        aria-label={`Decrease quantity of ${itemLabel}`}
        disabled={quantity <= min}
        onClick={onDecrement}
        className="flex size-7 items-center justify-center rounded-lg transition-colors hover:bg-card disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        <Minus className="size-3.5" />
      </button>
      <span className="w-7 text-center text-xs font-bold tabular-nums">{quantity}</span>
      <button
        type="button"
        aria-label={`Increase quantity of ${itemLabel}`}
        onClick={onIncrement}
        className="flex size-7 items-center justify-center rounded-lg transition-colors hover:bg-card cursor-pointer"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
