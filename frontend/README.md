# MultiMart Frontend – React Application Client

This directory houses the modern, single-page application (SPA) front-end constructed in React 18, utilizing TypeScript and styled with Tailwind CSS utility declarations (with optional Bootstrap layout components). It consumes Spring Boot REST APIs and maintains real-time socket connections.

## 🛠️ Main Libraries Used

- **React & React DOM**: Declarative UI rendering and hooks.
- **TypeScript**: Strongly typed schemas for Buyers, Sellers, and Admins.
- **Tailwind CSS / Bootstrap**: Responsive utility grid layouts and spacing.
- **Lucide React**: Uniform, elegant SVG iconography.
- **Framer Motion (`motion/react`)**: High-performance transition animations.

## 📁 Internal Architecture

- `/src/App.tsx`: Central coordinator managing active session state, global auth checking, real-time WebSocket connection setup, and routing to portals.
- `/src/types.ts`: Universal layout definition contracts for users, products, orders, reviews, carts, and notification packets.
- `/src/components/LoginPage.tsx`: Accessible portal allowing seamless transition between preset profiles or new custom registrations.
- `/src/components/CustomerPortal.tsx`: E-Commerce buyer storefront including search, recent histories, cart modifiers, and reviews.
- `/src/components/VendorPortal.tsx`: Seller portal dashboard for product logs, sales metrics, and transaction status adjustments.
- `/src/components/AdminPortal.tsx`: Platform monitor for merchant verification and aggregate store metrics.
- `/src/components/PersonaSwitcher.tsx`: Fast switcher for development testing of three-persona behaviors.
