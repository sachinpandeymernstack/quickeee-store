import { ShieldCheck, Truck, Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-card print:hidden">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-xl font-extrabold italic tracking-tight text-foreground">
            quickeee
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Curated tech &amp; everyday essentials.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="size-3.5 text-primary" />
            Free delivery above ₹999
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Zap className="size-3.5 text-primary" />
            Instant coupon savings
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-primary" />
            100% Secure Checkout
          </span>
        </div>
      </div>

      <div className="border-t border-border bg-secondary/50 px-4 py-3 text-center text-xs font-medium text-muted-foreground">
        Made with ❤️ by{" "}
        <a
          href="https://www.linkedin.com/in/sachinpandeygurh/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          Sachin Pandey
        </a>
      </div>
    </footer>
  );
}
