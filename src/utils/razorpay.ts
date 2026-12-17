interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: {
    name?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function openRazorpayTestCheckout(params: {
  amountInRupees: number;
  customerName: string;
  customerPhone: string;
  description: string;
}): Promise<{ paymentId: string }> {
  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
  if (!keyId) {
    throw new Error("Payment gateway is not configured.");
  }

  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error("Unable to load payment gateway. Check your internet connection.");
  }

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: keyId,
      amount: Math.round(params.amountInRupees * 100), // Razorpay expects paise
      currency: "INR",
      name: "Quickeee",
      description: params.description,
      prefill: {
        name: params.customerName,
        contact: params.customerPhone.replace(/\s+/g, ""),
      },
      theme: {
        color: "#e23744",
      },
      handler: (response) => {
        resolve({ paymentId: response.razorpay_payment_id });
      },
      modal: {
        ondismiss: () => {
          reject(new Error("Payment was cancelled. Please retry to complete your order."));
        },
      },
    });

    rzp.open();
  });
}
