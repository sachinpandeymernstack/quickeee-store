import { CreditCard, Heart, Home, ShoppingBag, Tag } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "@/context/StoreContext";

export function MobileBottomNav() {
  const { pricing, wishlistIds } = useStore();
  const location = useLocation();

  if (location.pathname === "/checkout") {
    return null;
  }

  const items = [
    { path: "/", label: "Home", icon: Home },
    { path: "/coupons", label: "Deals", icon: Tag },
    { path: "/bag", label: "Bag", icon: ShoppingBag, badge: pricing.itemCount },
    { path: "/checkout", label: "Pay", icon: CreditCard },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md md:hidden print:hidden"
    >
      <div className="mx-auto grid h-15 max-w-md grid-cols-5 items-center px-2">
        {items.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className={`size-5 ${active ? "stroke-[2.25]" : ""}`} />
              <span>{item.label}</span>
              {active && <span className="h-0.5 w-4 rounded-full bg-primary" />}
            </Link>
          );
        })}

        <Link
          to="/wishlist"
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
            location.pathname === "/wishlist" ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <div className="relative">
            <Heart
              className={`size-5 ${
                location.pathname === "/wishlist" ? "fill-primary text-primary" : ""
              }`}
            />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground tabular-nums ring-2 ring-card">
                {wishlistIds.length}
              </span>
            )}
          </div>
          <span>Wishlist</span>
          {location.pathname === "/wishlist" && (
            <span className="h-0.5 w-4 rounded-full bg-primary" />
          )}
        </Link>

        {items.slice(2).map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <div className="relative">
                <Icon className={`size-5 ${active ? "stroke-[2.25]" : ""}`} />
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground tabular-nums">
                    {String(item.badge).padStart(2, "0")}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
              {active && <span className="h-0.5 w-4 rounded-full bg-primary" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
