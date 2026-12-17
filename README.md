# Quickeee — Smart Tech & Everyday Essentials

> A responsive e-commerce shopping flow (**Browse → Product Details → Wishlist → Bag → Coupons → Checkout → Payment Success**) built with React 19, TypeScript, Tailwind CSS v4, TanStack Query, React Context, and Framer Motion.

## Tech Stack
- **Framework:** React 19 + Vite + TypeScript
- **Styling & UI:** Tailwind CSS v4, Radix UI / shadcn primitives, Lucide Icons, Metropolis & Open Sans typography
- **State & Persistence:** React Context (`StoreContext` + `ThemeContext`) persisted in `localStorage`
- **Data & Pagination:** TanStack Query (`useInfiniteQuery` for 65-item paginated catalog, `useQuery`, `useMutation`)
- **Animations:** Framer Motion (directional theme sweep, sticky frosted-glass search/category bar, route transitions, staggered cards, and confirmation animation)

## Setup & Running Locally
```bash
# 1. Clone the repository
git clone https://github.com/sachinpandeymernstack/quickeee-store.git
cd quickeee-store

# 2. Install dependencies
npm install

# 3. Configure environment (optional for Express Pay gateway)
cp .env.example .env

# 4. Start development server
npm run dev
```

## Features & Screens
- **Product Listing (`/`):** 65 curated tech products with `useInfiniteQuery` pagination (`12` per page + compact `"View More"` bar), animated rotating search suggestions, sticky frosted-glass category pills, price-tier filters, sorting, and `360px`–`1440px` responsive cards.
- **Product Details (`/product/:id?variant=...&qty=...`):** URL-synced variant & quantity selection, shareable link copy, coupon teaser, dual Add to Bag / Buy Now CTAs, and related products.
- **Wishlist (`/wishlist`):** Persistent saved items with `"Move to Bag"` variant picker and undoable removal.
- **Bag (`/bag`):** Inline variant switcher, shared `QuantityStepper`, `₹999` free-delivery progress bar, itemized `PriceBreakdownCard`, coupon management, and undo-on-remove toast.
- **Coupons (`/coupons`):** Available / Unavailable split with exact unlock amounts, `"Best offer"` highlight, manual code validation, copy-to-clipboard, and animated expandable terms.
- **Checkout (`/checkout`):** Saved & add-new delivery addresses, sticky mobile / side-panel desktop Order Summary, Express Pay / UPI / Card (Visa, Mastercard, RuPay detection) / Net Banking / Cash on Delivery (`< ₹5,000`), and retryable error handling.
- **Payment Success (`/success`):** Confirmation animation, Order ID & Transaction ID, itemized summary, Download Receipt (`.txt`), Share Receipt, and `"Continue shopping"` bag reset.
- **Live Multi-Theme System:** 6 curated light & dark palettes (`Cranberry Classic`, `Midnight Amber`, `Cobalt & Slate`, `Sunset Flame`, `Emerald Mint`, `Royal Violet`) with directional top-to-bottom / bottom-to-top Framer Motion sweep transitions.
