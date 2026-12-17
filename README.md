<div align="center">

# Quickeee.

### Smart Tech & Everyday Essentials — 5-Screen E-Commerce Flow

[![Live Demo](https://img.shields.io/badge/Live%20Demo-quickee--sachin.vercel.app-E23744?style=for-the-badge&logo=vercel&logoColor=white)](https://quickee-sachin.vercel.app)
[![React](https://img.shields.io/badge/React-19-2D2D2D?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-2D2D2D?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-2D2D2D?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4)](https://tailwindcss.com)
[![TanStack Query](https://img.shields.io/badge/TanStack%20Query-v5-2D2D2D?style=for-the-badge&logo=reactquery&logoColor=FF4154)](https://tanstack.com/query)

**[Explore Live Storefront →](https://quickee-sachin.vercel.app)**

</div>

---

> [!IMPORTANT]
> ### Test Payment Credentials (Checkout Gateway)
> Use these test card details on `/checkout` when testing online payments:
> - **Card Number:** `4100 2800 0000 1007`
> - **Expiry Date:** Any valid future `MM/YY` (e.g. `12/29`)
> - **CVV:** Any random 3-digit number (e.g. `123`)
> - **Cardholder Name & OTP:** Any random name and test OTP (if prompted)

---

## The Task & Why It Matters

Built for the **Quickeee Software Development Intern Engineering Assignment**, this project designs and implements the **last five screens before "order placed"** for an original online tech store:

> **Product Listing → Bag → Coupons → Checkout & Payment → Payment Success**

### Why This Architecture
- **Math & State Integrity:** Bag items, variant price deltas, `₹999` free-delivery thresholds, capped percentage coupons, and `< ₹5,000` Cash-on-Delivery eligibility stay **100% in sync** across every screen and survive browser refreshes.
- **360px-to-1440px Craft:** Mobile-first layouts starting at `360px` (horizontal cards, sticky bottom pay bar, compact bottom navigation) scaling cleanly to `1440px` desktop grids and side panels.
- **Tactile Feedback & Motion:** Purposeful Framer Motion transitions, skeleton loaders, undoable removals, and directional theme sweeps make every interaction feel immediate and considered.

---

## Live Multi-Theme System

Switch between **6 curated light & dark palettes** anytime using the **Palette** button in the header. Selecting a theme triggers a smooth **`1.05s` directional Framer Motion curtain sweep** (**top-to-bottom** forward, **bottom-to-top** backward) paired with `0.65s–0.75s` CSS variable morphing:

| Theme | Mode | Primary Color | Surface & Ink |
| :--- | :--- | :--- | :--- |
| **Cranberry Classic** | Light | ![#E23744](https://img.shields.io/badge/-%23E23744-E23744?style=flat-square) | ![#FFFFFF](https://img.shields.io/badge/-%23FFFFFF-FFFFFF?style=flat-square) ![#2D2D2D](https://img.shields.io/badge/-%232D2D2D-2D2D2D?style=flat-square) |
| **Midnight Amber** | Dark | ![#FC8D32](https://img.shields.io/badge/-%23FC8D32-FC8D32?style=flat-square) | ![#0D0D0D](https://img.shields.io/badge/-%230D0D0D-0D0D0D?style=flat-square) ![#1A1A1A](https://img.shields.io/badge/-%231A1A1A-1A1A1A?style=flat-square) |
| **Cobalt & Slate** | Light | ![#1472B8](https://img.shields.io/badge/-%231472B8-1472B8?style=flat-square) | ![#FF9F00](https://img.shields.io/badge/-%23FF9F00-FF9F00?style=flat-square) ![#222E3D](https://img.shields.io/badge/-%23222E3D-222E3D?style=flat-square) |
| **Sunset Flame** | Light | ![#F24E1E](https://img.shields.io/badge/-%23F24E1E-F24E1E?style=flat-square) | ![#FF8C2E](https://img.shields.io/badge/-%23FF8C2E-FF8C2E?style=flat-square) ![#232B38](https://img.shields.io/badge/-%23232B38-232B38?style=flat-square) |
| **Emerald Mint** | Light | ![#059669](https://img.shields.io/badge/-%23059669-059669?style=flat-square) | ![#ECFDF5](https://img.shields.io/badge/-%23ECFDF5-ECFDF5?style=flat-square) ![#18181B](https://img.shields.io/badge/-%2318181B-18181B?style=flat-square) |
| **Royal Violet** | Light | ![#7C3AED](https://img.shields.io/badge/-%237C3AED-7C3AED?style=flat-square) | ![#F5F3FF](https://img.shields.io/badge/-%23F5F3FF-F5F3FF?style=flat-square) ![#1E1B4B](https://img.shields.io/badge/-%231E1B4B-1E1B4B?style=flat-square) |

---

## Screens & Implemented Features

| Screen | Route | Highlights |
| :--- | :--- | :--- |
| **01 · Product Listing** | `/` | **65 curated products** with TanStack `useInfiniteQuery` pagination (`12`/page + compact `"View More"` bar), animated rotating search suggestions, sticky frosted-glass category pills, price-tier filters, sorting, and `360px` horizontal cards. |
| **Product Details** | `/product/:id` | URL-synced `?variant=...&qty=...` state, shareable link copy, coupon teaser, dual **Add to Bag** / **Buy Now** CTAs, and related products. |
| **Wishlist** | `/wishlist` | Persistent saved items with `"Move to Bag"` variant picker and undoable removal. |
| **02 · Bag** | `/bag` | Inline variant switcher, shared `QuantityStepper`, `₹999` free-delivery progress bar, itemized `PriceBreakdownCard`, coupon removal, and undo-on-remove toast. |
| **03 · Coupons** | `/coupons` | **Available** vs **Unavailable** split with exact unlock reasons (e.g. `"Add ₹240 more to unlock"`), `"Best offer"` badge, flat & capped `%` rules, manual validation, copy code, and animated expandable terms. |
| **04 · Checkout & Payment** | `/checkout` | Saved & add-new addresses, always-visible Order Summary (sticky mobile bar / desktop side panel), **Express Pay**, **UPI**, **Card** (4-digit grouping + Visa/Mastercard/RuPay detection), **Net Banking**, **COD (`< ₹5,000`)**, double-tap lock, and inline **Retry Payment**. |
| **05 · Payment Success** | `/success` | Spring confirmation animation, Order ID & Transaction ID, itemized summary, **Print Receipt**, **Download Receipt (`.txt`)**, **Share Receipt**, and `"Continue shopping"` bag reset. |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Core** | React 19, TypeScript (strict), Vite 7, React Router v7 |
| **Styling & UI** | Tailwind CSS v4 (runtime `--theme-*` variables), Radix UI primitives, Lucide Icons, Metropolis & Open Sans fonts |
| **State & Persistence** | React Context (`StoreContext` + `ThemeContext`) + `useReducer` + `localStorage` |
| **Data & Async** | TanStack Query v5 (`useInfiniteQuery`, `useQuery`, `useMutation`) |
| **Motion & Feedback** | Framer Motion v12 + Sonner Toasts |

---

## Project Structure

```text
src/
├── components/
│   ├── layout/        # Header, Footer, MobileBottomNav, FloatingCartButton, ThemeSwitcher
│   ├── products/      # ProductCard, ProductCardSkeleton, VariantPickerSheet
│   ├── shared/        # AnimatedSearchInput, MarqueeTicker, PriceBreakdownCard, QuantityStepper
│   └── ui/            # Reusable Radix + Tailwind primitives
├── context/           # StoreContext (bag/coupon/address/order) & ThemeContext (6 palettes + sweep)
├── data/              # 65 products, 6 coupons, saved addresses, banks, themes
├── hooks/             # TanStack Query hooks (useInfiniteProductsQuery, useCouponsQuery, payment mutation)
├── screens/           # Lazy-loaded route screens (ProductListing, ProductDetails, Wishlist, Bag, Coupons, Checkout, Success)
├── types/             # Strict TypeScript domain models
└── utils/             # en-IN currency formatter, pricing engine, UPI/Card validators, gateway loader
```

---

## Running Locally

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

# 5. Build for production
npm run build
```

---

<div align="center">

Made with ❤️ by **[Sachin Pandey](https://www.linkedin.com/in/sachinpandeygurh/)**

</div>
