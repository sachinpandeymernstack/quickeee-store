import { ChevronDown, Heart, MapPin, Tag } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";
import { useStore } from "@/context/StoreContext";

export function Header() {
  const { selectedAddress, wishlistIds } = useStore();
  const location = useLocation();

  return (
    <header className="relative border-b border-border bg-card print:hidden">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3.5 sm:h-16 sm:px-6">
        {/* Left: Standalone Black Wordmark (Brand Guide) + Delivery Location */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center rounded-lg px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="font-display text-xl font-extrabold italic tracking-tight text-foreground sm:text-2xl">
              quickeee
            </span>
          </Link>

          <span className="hidden h-5 w-px bg-border sm:block" aria-hidden="true" />

          <Link
            to="/checkout"
            className="hidden min-w-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-secondary/80 sm:flex"
          >
            <MapPin className="size-4 shrink-0 text-primary" />
            <div className="min-w-0 leading-tight">
              <p className="text-[10px] font-medium text-muted-foreground">Delivering to</p>
              <p className="flex items-center gap-1 truncate text-xs font-bold text-foreground">
                <span className="truncate">
                  {selectedAddress
                    ? `${selectedAddress.city} · ${selectedAddress.pincode}`
                    : "Select location"}
                </span>
                <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
              </p>
            </div>
          </Link>
        </div>

        {/* Right: Mobile Location + Theme Switcher + Desktop Quick Actions */}
        <div className="flex min-w-0 items-center gap-2">
          {/* Compact Location on Mobile */}
          <Link
            to="/checkout"
            className="flex min-w-0 items-center gap-1 rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-[11px] font-semibold text-foreground sm:hidden"
          >
            <MapPin className="size-3 shrink-0 text-primary" />
            <span className="truncate">
              {selectedAddress ? selectedAddress.city : "Location"}
            </span>
            <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
          </Link>

          <ThemeSwitcher />

          {/* Offers / Coupons Pill (Desktop) */}
          <Link
            to="/coupons"
            className={`hidden items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors sm:inline-flex ${
              location.pathname === "/coupons"
                ? "border-primary bg-accent text-primary"
                : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary/60"
            }`}
          >
            <Tag className="size-3.5 text-primary" />
            <span>Offers</span>
          </Link>

          {/* Wishlist Button (Desktop) */}
          <Link
            to="/wishlist"
            aria-label={`Wishlist with ${wishlistIds.length} saved items`}
            className={`relative hidden items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors sm:inline-flex ${
              location.pathname === "/wishlist"
                ? "border-primary bg-accent text-primary"
                : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary/60"
            }`}
          >
            <Heart
              className={`size-3.5 ${
                location.pathname === "/wishlist" || wishlistIds.length > 0
                  ? "fill-primary text-primary"
                  : "text-foreground"
              }`}
            />
            <span>Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white tabular-nums">
                {wishlistIds.length}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
