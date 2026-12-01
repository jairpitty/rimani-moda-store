# Security notes

- 2026-12-01: HawkScan (DAST) was NOT performed. No paid security services are authorized for this project. An automated hook suggested running it; it was skipped on the owner's instruction.
- Built-in checks in place: territory guard (cart, /api/checkout, webhook), fail-closed duplicate-order protection, promotion codes disabled in Checkout, order-failure email alerts via Resend (verified delivered 2026-12-01; temporary test route removed).
