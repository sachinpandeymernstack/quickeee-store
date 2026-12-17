import { useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  Download,
  MapPin,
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
import { generateReceiptPdfBlob } from "@/utils/receiptPdf";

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

  const buildShareText = () =>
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
        (i) =>
          `- ${i.brand} ${i.name} (${i.variantLabel}) x${i.quantity}: ${formatINR(i.unitPrice * i.quantity)}`
      ),
    ].join("\n");

  const handleDownloadPdf = () => {
    const blob = generateReceiptPdfBlob(lastOrder);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lastOrder.orderId}-receipt.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("PDF receipt downloaded");
  };

  const handleShareReceipt = async () => {
    const text = buildShareText();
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
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 print:max-w-none print:px-0 print:py-0">
      {/* Print-Only Formal Invoice Header */}
      <div className="hidden print:mb-6 print:flex print:items-end print:justify-between print:border-b-2 print:border-primary print:pb-4">
        <div>
          <p className="font-display text-3xl font-extrabold italic tracking-tight text-black">
            quickeee
          </p>
          <p className="text-xs text-neutral-600">Smart Tech &amp; Everyday Essentials</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-extrabold uppercase tracking-wider text-black">
            Order Receipt
          </p>
          <p className="font-mono text-xs font-bold text-primary">{lastOrder.orderId}</p>
        </div>
      </div>

      {/* Screen-Only Success Hero Animation */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="text-center print:hidden"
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
      <Card className="mt-8 print:mt-0 print:border-0 print:shadow-none">
        <CardHeader className="pb-3 print:px-0">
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

        <CardContent className="space-y-5 print:px-0">
          <div className="grid grid-cols-2 gap-4 rounded-xl bg-secondary/50 p-4 text-sm sm:grid-cols-4">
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

          {/* Delivery Address */}
          <div className="rounded-xl border border-border p-3.5 text-xs">
            <p className="mb-1 flex items-center gap-1.5 font-bold uppercase tracking-wider text-muted-foreground">
              <MapPin className="size-3.5 text-primary" />
              Delivery Address
            </p>
            <p className="font-semibold text-foreground">
              {lastOrder.address.fullName} ({lastOrder.address.label}) · {lastOrder.address.phone}
            </p>
            <p className="mt-0.5 text-muted-foreground">
              {lastOrder.address.line1}, {lastOrder.address.city}, {lastOrder.address.state} —{" "}
              {lastOrder.address.pincode}
            </p>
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
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="size-12 shrink-0 rounded-lg border border-border bg-secondary object-cover print:hidden"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {item.brand} {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.variantLabel} · Qty {item.quantity} × {formatINR(item.unitPrice)}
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

          {/* Price Breakdown */}
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Total MRP</span>
              <span className="tabular-nums text-foreground">{formatINR(lastOrder.totals.totalMrp)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Product Discount</span>
              <span className="tabular-nums font-semibold text-primary">
                -{formatINR(lastOrder.totals.productDiscount)}
              </span>
            </div>
            {lastOrder.totals.couponDiscount > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>
                  Coupon Discount{" "}
                  {lastOrder.appliedCouponCode ? `(${lastOrder.appliedCouponCode})` : ""}
                </span>
                <span className="tabular-nums font-semibold text-primary">
                  -{formatINR(lastOrder.totals.couponDiscount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground">
              <span>Delivery Fee</span>
              <span className="tabular-nums font-semibold text-foreground">
                {lastOrder.totals.deliveryFee === 0
                  ? "FREE"
                  : formatINR(lastOrder.totals.deliveryFee)}
              </span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between text-sm font-extrabold text-foreground">
              <span>Total Paid</span>
              <span className="tabular-nums text-primary">{formatINR(lastOrder.amountPaid)}</span>
            </div>
          </div>

          <Separator className="print:hidden" />

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="size-4" />
                Print Receipt
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadPdf}>
                <Download className="size-4" />
                Download PDF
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
