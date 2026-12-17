import { useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  Download,
  Package,
  Printer,
  Receipt,
  Share2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/utils/currency";

export function Success() {
  const navigate = useNavigate();
  const { lastOrder, clearBag } = useStore();

  useEffect(() => {
    if (!lastOrder) {
      navigate("/", { replace: true });
    }
  }, [lastOrder, navigate]);

  if (!lastOrder) return null;

  const handleContinueShopping = () => {
    clearBag();
    navigate("/");
  };

  const buildReceiptText = () =>
    [
      "QUICKEEE — ORDER RECEIPT",
      "========================",
      `Order ID: ${lastOrder.orderId}`,
      ...(lastOrder.transactionId ? [`Transaction ID: ${lastOrder.transactionId}`] : []),
      `Date & Time: ${lastOrder.paidAt}`,
      `Payment Method: ${lastOrder.paymentMethodLabel}`,
      `Amount Paid: ${formatINR(lastOrder.amountPaid)}`,
      `Estimated Delivery: ${lastOrder.estimatedDelivery}`,
      "",
      "Delivery Address:",
      `${lastOrder.address.fullName} (${lastOrder.address.label})`,
      `${lastOrder.address.line1}, ${lastOrder.address.city} - ${lastOrder.address.pincode}`,
      "",
      "Items:",
      ...lastOrder.items.map(
        (i) => `- ${i.brand} ${i.name} (${i.variantLabel}) x${i.quantity}: ${formatINR(i.unitPrice * i.quantity)}`
      ),
    ].join("\n");

  const handleDownloadReceipt = () => {
    const blob = new Blob([buildReceiptText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lastOrder.orderId}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Receipt downloaded");
  };

  const handleShareReceipt = async () => {
    const text = buildReceiptText();
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Quickeee Order ${lastOrder.orderId}`,
          text,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Receipt copied to clipboard");
    } catch {
      toast.error("Unable to share receipt");
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Success Hero Animation */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
          className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary text-white ring-8 ring-accent"
        >
          <Check className="size-10 stroke-[2.75]" />
        </motion.div>

        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-primary">
          Order Confirmed
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
          Payment successful!
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Thanks for shopping with Quickeee. Your order is confirmed and being packed.
        </p>
      </motion.div>

      {/* Receipt Metadata Card */}
      <Card className="mt-8">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-base">
            <span className="flex items-center gap-2">
              <Receipt className="size-4 text-primary" />
              Order Details
            </span>
            <span className="font-mono text-sm font-bold text-primary">{lastOrder.orderId}</span>
          </CardTitle>
          {lastOrder.transactionId && (
            <p className="text-xs text-muted-foreground">
              Transaction ID:{" "}
              <span className="font-mono font-semibold text-foreground">
                {lastOrder.transactionId}
              </span>
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 rounded-xl bg-secondary/40 p-4 text-sm sm:grid-cols-4">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Amount Paid</p>
              <p className="mt-0.5 font-display font-extrabold text-foreground tabular-nums">
                {formatINR(lastOrder.amountPaid)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Payment Method</p>
              <p className="mt-0.5 font-semibold text-foreground">{lastOrder.paymentMethodLabel}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Date &amp; Time</p>
              <p className="mt-0.5 font-medium text-foreground">{lastOrder.paidAt}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Estimated Delivery</p>
              <p className="mt-0.5 inline-flex items-center gap-1 font-semibold text-primary">
                <Calendar className="size-3.5" />
                {lastOrder.estimatedDelivery}
              </p>
            </div>
          </div>

          <Separator />

          {/* Items Summary */}
          <div>
            <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Package className="size-3.5" />
              Items Summary ({lastOrder.items.length})
            </p>
            <div className="space-y-3">
              {lastOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantLabel}`}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="size-12 shrink-0 rounded-lg border border-border object-cover bg-secondary"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {item.brand} {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.variantLabel} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-bold tabular-nums">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="size-4" />
                Print Receipt
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadReceipt}>
                <Download className="size-4" />
                Download
              </Button>
              <Button variant="outline" size="sm" onClick={handleShareReceipt}>
                <Share2 className="size-4" />
                Share
              </Button>
            </div>

            <Button size="lg" onClick={handleContinueShopping}>
              Continue shopping
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
