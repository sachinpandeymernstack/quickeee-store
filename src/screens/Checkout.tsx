import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Zap,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { PriceBreakdownCard } from "@/components/shared/PriceBreakdownCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/context/StoreContext";
import { BANKS, UPI_APPS } from "@/data/checkout";
import { PRODUCTS } from "@/data/products";
import { useProcessPaymentMutation } from "@/hooks/useStoreQueries";
import type { PaymentMethodType } from "@/types/store";
import { formatINR } from "@/utils/currency";
import { getVariantPricing } from "@/utils/pricing";
import { openRazorpayTestCheckout } from "@/utils/razorpay";
import {
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidCvv,
  isValidExpiry,
  isValidUpiId,
} from "@/utils/validation";

export function Checkout() {
  const navigate = useNavigate();
  const {
    bagItems,
    appliedCoupon,
    pricing,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    lastPaymentMethod,
    setPaymentMethod,
    completeOrder,
  } = useStore();

  const paymentMutation = useProcessPaymentMutation();
  const isOrderCompletedRef = useRef(false);

  // Redirect to bag only if arrived at checkout with an empty bag (not after completing an order)
  useEffect(() => {
    if (bagItems.length === 0 && !isOrderCompletedRef.current) {
      navigate("/bag", { replace: true });
    }
  }, [bagItems.length, navigate]);

  // Active payment method (fallback if COD was last used but order >= ₹5,000)
  const [method, setMethod] = useState<PaymentMethodType>(() =>
    lastPaymentMethod === "cod" && !pricing.isCodEligible ? "upi" : lastPaymentMethod
  );

  useEffect(() => {
    if (method === "cod" && !pricing.isCodEligible) {
      setMethod("upi");
    }
  }, [method, pricing.isCodEligible]);

  const handleMethodChange = (next: PaymentMethodType) => {
    if (next === "cod" && !pricing.isCodEligible) return;
    setMethod(next);
    setPaymentMethod(next);
    paymentMutation.reset();
  };

  // Address modal states
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFullName, setNewFullName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newLine1, setNewLine1] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newState, setNewState] = useState("");
  const [newPincode, setNewPincode] = useState("");
  const [newLabel, setNewLabel] = useState("Home");

  // UPI state
  const [upiApp, setUpiApp] = useState<string>("");
  const [upiId, setUpiId] = useState<string>("");

  // Card state
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  // Net banking & Gateway state
  const [selectedBankId, setSelectedBankId] = useState("");
  const [isOpeningGateway, setIsOpeningGateway] = useState(false);
  const [gatewayError, setGatewayError] = useState<string | null>(null);

  const cardNetwork = detectCardNetwork(cardNumber);

  // Payment method validity
  const isUpiValid = upiApp !== "" || isValidUpiId(upiId);
  const isCardValid =
    isValidCardNumber(cardNumber) &&
    isValidExpiry(cardExpiry) &&
    isValidCvv(cardCvv) &&
    cardName.trim().length >= 2;
  const isNetBankingValid = selectedBankId !== "";
  const isCodValid = pricing.isCodEligible;
  const isRazorpayValid = Boolean(import.meta.env.VITE_RAZORPAY_KEY_ID);

  const isChosenMethodValid =
    Boolean(selectedAddress) &&
    ((method === "upi" && isUpiValid) ||
      (method === "card" && isCardValid) ||
      (method === "netbanking" && isNetBankingValid) ||
      (method === "cod" && isCodValid) ||
      (method === "razorpay" && isRazorpayValid));

  const getPaymentMethodLabel = (): string => {
    switch (method) {
      case "upi":
        if (upiId.trim()) return `UPI (${upiId.trim()})`;
        return `UPI (${UPI_APPS.find((a) => a.id === upiApp)?.name ?? "UPI App"})`;
      case "card": {
        const last4 = cardNumber.replace(/\D/g, "").slice(-4);
        return `${cardNetwork ?? "Card"} ending in ${last4}`;
      }
      case "netbanking":
        return `Net Banking (${BANKS.find((b) => b.id === selectedBankId)?.name ?? "Bank"})`;
      case "cod":
        return "Cash on Delivery";
      case "razorpay":
        return "Express Pay Gateway";
    }
  };

  const isProcessing = paymentMutation.isPending || isOpeningGateway;

  const handlePay = async () => {
    if (!isChosenMethodValid || !selectedAddress || isProcessing) return;
    setGatewayError(null);
    paymentMutation.reset();

    if (method === "cod") {
      paymentMutation.mutate(
        {
          bagItems,
          pricing,
          address: selectedAddress,
          paymentType: "cod",
          paymentMethodLabel: getPaymentMethodLabel(),
          appliedCouponCode: appliedCoupon?.code ?? null,
        },
        {
          onSuccess: (receipt) => {
            isOrderCompletedRef.current = true;
            completeOrder(receipt);
            navigate("/success", { replace: true });
          },
          onError: (err) => {
            toast.error(err.message);
          },
        }
      );
      return;
    }

    if (method === "upi" && upiId.trim().toLowerCase() === "fail@upi") {
      setGatewayError("Payment was declined by your UPI provider. Please retry or choose another payment method.");
      toast.error("Payment failed. Please retry.");
      return;
    }

    // Open Payment Gateway for all online payment options (Express Pay, UPI, Card, Net Banking)
    setIsOpeningGateway(true);
    try {
      const { paymentId } = await openRazorpayTestCheckout({
        amountInRupees: pricing.amountPayable,
        customerName: selectedAddress.fullName,
        customerPhone: selectedAddress.phone,
        description: `Quickeee Order (${pricing.itemCount} items)`,
      });

      paymentMutation.mutate(
        {
          bagItems,
          pricing,
          address: selectedAddress,
          paymentType: method,
          paymentMethodLabel: `${getPaymentMethodLabel()} · ${paymentId}`,
          appliedCouponCode: appliedCoupon?.code ?? null,
          transactionId: paymentId,
        },
        {
          onSuccess: (receipt) => {
            isOrderCompletedRef.current = true;
            completeOrder(receipt);
            navigate("/success", { replace: true });
          },
          onError: (err) => {
            setGatewayError(err.message);
            toast.error(err.message);
          },
        }
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Payment could not be completed. Please try again.";
      setGatewayError(message);
      toast.error(message);
    } finally {
      setIsOpeningGateway(false);
    }
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newPhone.trim() || !newLine1.trim() || !newCity.trim() || !newPincode.trim()) {
      toast.error("Please fill all required address fields.");
      return;
    }
    addAddress({
      label: newLabel.trim() || "Other",
      fullName: newFullName.trim(),
      phone: newPhone.trim(),
      line1: newLine1.trim(),
      city: newCity.trim(),
      state: newState.trim() || "India",
      pincode: newPincode.trim(),
    });
    setShowAddForm(false);
    setAddressDialogOpen(false);
    setNewFullName("");
    setNewPhone("");
    setNewLine1("");
    setNewCity("");
    setNewState("");
    setNewPincode("");
    toast.success("Delivery address added");
  };

  if (bagItems.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:pb-12">
      <div className="mb-6">
        <Link
          to="/bag"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to Bag
        </Link>
        <p className="mt-2 text-xs font-bold uppercase tracking-widest text-primary">
          Secure Checkout
        </p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Checkout &amp; Payment
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left column: Address + Payment Methods */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Delivery Address */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="size-4 text-primary" />
                Delivery Address
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowAddForm(false);
                  setAddressDialogOpen(true);
                }}
              >
                Change / Add
              </Button>
            </CardHeader>
            <CardContent>
              {selectedAddress && (
                <div className="rounded-xl border border-border bg-secondary/40 p-4">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-foreground">
                      {selectedAddress.fullName}
                    </span>
                    <Badge variant="secondary">{selectedAddress.label}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedAddress.line1}
                    {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ""}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedAddress.city}, {selectedAddress.state} — {selectedAddress.pincode}
                  </p>
                  <p className="mt-1 text-xs font-medium text-foreground">
                    Phone: {selectedAddress.phone}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 2. Payment Methods */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Lock className="size-4 text-primary" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Method Tabs */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {[
                  { id: "razorpay" as const, label: "Express Pay", icon: Zap, disabled: false },
                  { id: "upi" as const, label: "UPI", icon: Smartphone, disabled: false },
                  { id: "card" as const, label: "Card", icon: CreditCard, disabled: false },
                  { id: "netbanking" as const, label: "Net Banking", icon: Building2, disabled: false },
                  {
                    id: "cod" as const,
                    label: "Cash on Delivery",
                    icon: Banknote,
                    disabled: !pricing.isCodEligible,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = method === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => handleMethodChange(opt.id)}
                      className={`flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left text-xs font-semibold transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        active
                          ? "border-primary bg-accent text-accent-foreground shadow-2xs"
                          : "border-border bg-card text-foreground hover:bg-secondary/60"
                      }`}
                    >
                      <Icon className={`size-4 ${active ? "text-primary" : "text-muted-foreground"}`} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {!pricing.isCodEligible && (
                <p className="text-xs font-medium text-primary">
                  Cash on Delivery is available only for orders under ₹5,000.
                </p>
              )}

              {/* UPI Form */}
              {method === "upi" && (
                <div className="space-y-4 rounded-xl border border-border bg-secondary/25 p-4">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">
                      Quick select UPI app
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {UPI_APPS.map((app) => {
                        const selected = upiApp === app.id;
                        return (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => {
                              setUpiApp(selected ? "" : app.id);
                              setUpiId("");
                            }}
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                              selected
                                ? "border-primary bg-card text-primary shadow-2xs"
                                : "border-border bg-card text-foreground hover:bg-secondary"
                            }`}
                          >
                            {app.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-border" />
                    <span className="mx-3 shrink text-[11px] font-medium uppercase text-muted-foreground">
                      or enter UPI ID
                    </span>
                    <div className="flex-grow border-t border-border" />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="upi-id">UPI ID</Label>
                    <Input
                      id="upi-id"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        if (e.target.value.trim()) setUpiApp("");
                      }}
                      placeholder="username@okicici"
                    />
                    {upiId.trim() !== "" && !isValidUpiId(upiId) && (
                      <p className="text-xs text-destructive">
                        Enter a valid UPI ID (e.g., name@bank).
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Card Form */}
              {method === "card" && (
                <div className="space-y-4 rounded-xl border border-border bg-secondary/25 p-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="card-number">Card Number</Label>
                      {cardNetwork && <Badge variant="accent">{cardNetwork}</Badge>}
                    </div>
                    <Input
                      id="card-number"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4111 2222 3333 4444"
                      className="font-mono tracking-wider"
                    />
                    {cardNumber.length > 0 && !isValidCardNumber(cardNumber) && (
                      <p className="text-xs text-destructive">Enter a 16-digit card number.</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="card-expiry">Expiry (MM/YY)</Label>
                      <Input
                        id="card-expiry"
                        inputMode="numeric"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        placeholder="08/28"
                        className="font-mono"
                      />
                      {cardExpiry.length > 0 && !isValidExpiry(cardExpiry) && (
                        <p className="text-xs text-destructive">Valid future MM/YY required.</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="card-cvv">CVV</Label>
                      <Input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        placeholder="123"
                        className="font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="card-name">Name on Card</Label>
                    <Input
                      id="card-name"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="Aarav Sharma"
                    />
                  </div>
                </div>
              )}

              {/* Net Banking Form */}
              {method === "netbanking" && (
                <div className="space-y-4 rounded-xl border border-border bg-secondary/25 p-4">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">Popular banks</p>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {BANKS.filter((b) => b.isPopular).map((bank) => {
                        const selected = selectedBankId === bank.id;
                        return (
                          <button
                            key={bank.id}
                            type="button"
                            onClick={() => setSelectedBankId(bank.id)}
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                              selected
                                ? "border-primary bg-card text-primary shadow-2xs"
                                : "border-border bg-card text-foreground hover:bg-secondary"
                            }`}
                          >
                            {bank.shortName}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="bank-select">All supported banks</Label>
                    <select
                      id="bank-select"
                      value={selectedBankId}
                      onChange={(e) => setSelectedBankId(e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                    >
                      <option value="">Select your bank...</option>
                      {BANKS.map((bank) => (
                        <option key={bank.id} value={bank.id}>
                          {bank.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* COD Info */}
              {method === "cod" && (
                <div className="rounded-xl border border-border bg-secondary/25 p-4 text-sm text-muted-foreground">
                  Pay{" "}
                  <strong className="font-bold text-foreground tabular-nums">
                    {formatINR(pricing.amountPayable)}
                  </strong>{" "}
                  via cash or UPI QR at your doorstep when your order arrives.
                </div>
              )}

              {/* Express Pay Info */}
              {method === "razorpay" && (
                <div className="rounded-xl border border-border bg-secondary/25 p-4 text-sm text-muted-foreground">
                  Complete your payment of{" "}
                  <strong className="font-bold text-foreground tabular-nums">
                    {formatINR(pricing.amountPayable)}
                  </strong>{" "}
                  instantly via UPI, Cards, Wallets, or Net Banking on our encrypted payment gateway.
                </div>
              )}

              {/* Payment Gateway Indicator for all payment options */}
              <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-2 font-medium">
                  <ShieldCheck className="size-4 text-primary" />
                  Secured by <strong className="text-foreground">Quickeee Pay Gateway</strong>
                </span>
                <span className="font-semibold text-foreground">256-bit SSL</span>
              </div>

              {/* Payment Error Banner with Retry Option */}
              {(paymentMutation.isError || gatewayError) && (
                <div
                  role="alert"
                  className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 text-xs font-medium text-destructive sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <p>{gatewayError ?? paymentMutation.error?.message}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={handlePay}
                    disabled={isProcessing}
                    className="shrink-0"
                  >
                    Retry Payment
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Desktop Sticky Order Summary */}
        <div className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="max-h-48 space-y-2.5 overflow-y-auto pr-1">
                {bagItems.map((item) => {
                  const product = PRODUCTS.find((p) => p.id === item.productId);
                  if (!product) return null;
                  const { variant, unitPrice } = getVariantPricing(product, item.variantId);
                  return (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{product.name}</p>
                        <p className="text-muted-foreground">
                          {variant.label} × {item.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold tabular-nums">
                        {formatINR(unitPrice * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <PriceBreakdownCard pricing={pricing} appliedCoupon={appliedCoupon} />

              <Button
                size="lg"
                className="w-full"
                disabled={!isChosenMethodValid || isProcessing}
                onClick={handlePay}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Processing payment...
                  </>
                ) : (
                  <>Pay {formatINR(pricing.amountPayable)}</>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mobile Sticky Bottom Pay Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium text-muted-foreground">Amount payable</p>
            <p className="font-display text-lg font-extrabold tabular-nums text-foreground">
              {formatINR(pricing.amountPayable)}
            </p>
          </div>
          <Button
            size="lg"
            className="min-w-44"
            disabled={!isChosenMethodValid || isProcessing}
            onClick={handlePay}
          >
            {isProcessing ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>Pay {formatINR(pricing.amountPayable)}</>
            )}
          </Button>
        </div>
      </div>

      {/* Change / Add Address Dialog */}
      <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{showAddForm ? "Add New Address" : "Select Delivery Address"}</DialogTitle>
          </DialogHeader>

          {!showAddForm ? (
            <div className="space-y-3">
              {addresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      selectAddress(addr.id);
                      setAddressDialogOpen(false);
                    }}
                    className={`w-full rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-primary bg-accent/60"
                        : "border-border bg-card hover:bg-secondary/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold">{addr.fullName}</span>
                        <Badge variant="secondary">{addr.label}</Badge>
                      </div>
                      {isSelected && <CheckCircle2 className="size-4 text-primary" />}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {addr.line1}, {addr.city} — {addr.pincode}
                    </p>
                  </button>
                );
              })}

              <Button variant="outline" className="w-full" onClick={() => setShowAddForm(true)}>
                <Plus className="size-4" />
                Add new address
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSaveNewAddress} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="addr-name">Full Name</Label>
                  <Input
                    id="addr-name"
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    placeholder="Priya Nair"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="addr-phone">Phone</Label>
                  <Input
                    id="addr-phone"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-line1">Address Line</Label>
                <Input
                  id="addr-line1"
                  value={newLine1}
                  onChange={(e) => setNewLine1(e.target.value)}
                  placeholder="House/Flat no., Street"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="addr-city">City</Label>
                  <Input
                    id="addr-city"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="Mumbai"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="addr-state">State</Label>
                  <Input
                    id="addr-state"
                    value={newState}
                    onChange={(e) => setNewState(e.target.value)}
                    placeholder="Maharashtra"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="addr-pin">Pincode</Label>
                  <Input
                    id="addr-pin"
                    value={newPincode}
                    onChange={(e) => setNewPincode(e.target.value)}
                    placeholder="400001"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                {["Home", "Work", "Other"].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setNewLabel(lbl)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                      newLabel === lbl
                        ? "bg-foreground text-background"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Save Address
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
