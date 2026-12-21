# JanRakshak — Locked Design & Engineering Contract

This file locks all UI design tokens, screen structures, and architectural constraints so future edits never drift from the specification.

## 1. Strict Scope (Non-Negotiable)
- **EMS-Only Domain:** Strictly **Citizens ↔ Ambulances ↔ Hospitals**. Never add fire engines, police, or general rescue units.
- **Zero Human-Dispatch Bottleneck:** Deterministic AI priority scoring (`P1–P5`) matches ambulance(s) and dispatches immediately. Do not add manual dispatcher Approve/Reject gates before assignment.
- **Strict Separation of Controls:** Simulation and fault-injection tools (Road Closure, Surge +4 Patients, Heavy Traffic Spike, Duty Refusal) live **exclusively** in the Administrator Dashboard's **Tab 4 — Simulation & Fault Injection** — never on the Citizen app.
- **No Hardcoded Secrets or Real IDs:** Read `VITE_GOOGLE_MAPS_API_KEY` from environment variables. Never display or store raw Aadhaar numbers; use masked UIDAI verification references only (e.g., `•••• •••• 4021`).

## 2. Locked UI/UX Design Tokens
- **Visual Direction:** Clean, minimalist, Ola/Uber-inspired medical utility UI matching all 11 screens in `JanRakshak_UI2_d85014d3.pdf`. Light mode only (no dark mode toggle).
- **Color Palette:**
  - Canvas & Cards: `#FFFFFF` (Pure White)
  - Secondary Surface: `#F8FAFC` (Soft Slate)
  - Borders: `#E2E8F0`
  - Primary Action & Active States: `#10B981` (Emerald Green, hover `#059669`)
  - Soft Highlight Banner: `#ECFDF5` (Pale Mint, border `#A7F3D0`)
  - Status Badges: High Availability / Verified `#10B981`, Limited / Pending `#F59E0B`, Critical P5 / ICU Full `#EF4444`
- **Typography:**
  - UI & Display: `Plus Jakarta Sans`
  - Telemetry / Metrics / Plates / Timestamps: `IBM Plex Mono` with `tabular-nums`
- **Viewport Strategy:**
  - Auth, Citizen, Ambulance Operator, and Hospital Staff portals render in a crisp `390×844` mobile frame centered on desktop viewports and full-bleed on mobile devices.
  - Administrator 5-Tab Command Dashboard renders full-width on desktop (`≥1440px`).
- **Global Header Pattern:** Back chevron (`<`), Title + Subtitle, top-right Language Toggle (`EN | HI | MR`).
- **App Icon:** Six-pointed Star of Life (emerald-to-cyan gradient) with centered GPS pin and white/emerald ambulance over subtle radar rings (no embedded text).

## 3. Core Rules
- **1-to-N Auto-Scaling:** 1–2 standard patients → 1 Standard BLS unit; Critical/Cardiac → 1 Advanced ICU (ALS) unit; 3+ patients or multi-vehicle crash → `Math.ceil(patients / 2)` units (minimum 1 ICU) with automatic hospital load splitting.
- **Free vs. Paid Ambulance Rule:**
  - `Government` and `Charitable` ambulances: **₹0.00 FREE** (hide payment method selector, CTA reads `COMPLETE FREE TRIP →`).
  - `Private` ambulances: RTO-regulated distance fare (`₹400` base first 5 km + `₹25/km` extra + `₹150` ICU/ALS surcharge if applicable - `₹50` approved subsidy when eligible).
- **Soft-Lock Bed Reservation:** Backend atomically reserves hospital ICU/General bed counts so two ambulances never claim the last bed.
- **Duty Refusal Forwarding:** Declining/timing out a dispatch immediately auto-forwards to the next fastest unit and appends an immutable `DUTY_REFUSAL_FORWARDED` entry in `compliance_logs`.
- **Google Maps Compliance:** Use `@vis.gl/react-google-maps`, `mapId="DEMO_MAP_ID"`, `internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}`, `Route.computeRoutes()`, and `AutocompleteSuggestion`. Maintain full interactive Pune road-graph fallback when Maps API key is unavailable or quota-limited.
