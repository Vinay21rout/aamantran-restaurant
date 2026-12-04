# Aamantran Restaurant — Digital Experience & Table QR Platform

Official web application for **Aamantran Restaurant (आमंत्रण रेस्टोरेंट)**, Chakradhar Nagar, Raigarh, Chhattisgarh 496001.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS + Lucide Icons + QRCode**, with optional zero-cost **Supabase** integration for relational bookings, table management, and staff authentication.

---

## Customer-Facing Routes

- `/` — Brand Home, Signature Dishes, Ambience Gallery & Guest Reviews
- `/menu` — Smart Digital Menu with Veg/Non-Veg, Spice/Mood filters & Search (Zero customer login required)
- `/menu?table=T05` — Table QR Dine-In Mode (`Water`, `Waiter`, `Bill`, and `Order Tray` + Post-Order Google Review & Photo invitation)
- `/kitchen-lab` — Chef's Secret Lab interactive custom dish simulator with transparent separate add-on & prep charges
- `/story` — Brand Heritage, Visual Identity System & Chakradhar Nagar Visit Info
- `/book` — Table Reservation & Live Status Tracker (`AAM-XXXX`)

*(Staff operations live on a private unlisted URL configured separately for restaurant management.)*

---

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and configure your private environment secrets (`STAFF_PORTAL_EMAIL`, `STAFF_PORTAL_PASSCODE`, `STAFF_SESSION_SECRET`, and optional Supabase keys) before deploying to production.
