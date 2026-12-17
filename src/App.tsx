import { Suspense, lazy } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { FloatingCartButton } from "@/components/layout/FloatingCartButton";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { MarqueeTicker } from "@/components/shared/MarqueeTicker";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductListing } from "@/screens/ProductListing";

const ProductDetails = lazy(() =>
  import("@/screens/ProductDetails").then((m) => ({ default: m.ProductDetails }))
);
const Wishlist = lazy(() =>
  import("@/screens/Wishlist").then((m) => ({ default: m.Wishlist }))
);
const Bag = lazy(() => import("@/screens/Bag").then((m) => ({ default: m.Bag })));
const Coupons = lazy(() =>
  import("@/screens/Coupons").then((m) => ({ default: m.Coupons }))
);
const Checkout = lazy(() =>
  import("@/screens/Checkout").then((m) => ({ default: m.Checkout }))
);
const Success = lazy(() =>
  import("@/screens/Success").then((m) => ({ default: m.Success }))
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-40 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground pb-16 md:pb-0">
      <MarqueeTicker />
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <Suspense fallback={<RouteFallback />}>
              <Routes location={location}>
                <Route path="/" element={<ProductListing />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/bag" element={<Bag />} />
                <Route path="/coupons" element={<Coupons />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/success" element={<Success />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <FloatingCartButton />
      <MobileBottomNav />
    </div>
  );
}
