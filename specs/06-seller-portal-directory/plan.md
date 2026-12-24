# Plan 06: Certified Sellers Directory, Seller Profiles & Seller Portal

## UI Layout (Matches Stitch `seller_portal/screen.png`)
- `/sellers`: Directory of certified Karachi solar EPCs filterable by segment (`All / Residential / Commercial`), showing PEC/AEDB badge, Security Bond, Star Rating, Completed Installations, Karachi Areas, and link to profile.
- `/sellers/[id]`: Full Seller Profile with certification details, security bond, masked phone, all listed solar power plants, and verified customer reviews.
- `/seller`: 4-tab Seller Portal with active seller switcher & Active Security Bond badge top-right:
  1. `Open Buyer Requirements`: Select a Karachi buyer request on the left and submit a detailed proposal on the right with live `-2.5%` / `-1.5%` seller commission & net payout preview.
  2. `Active Orders & Site Visits`: Schedule CNIC-verified technician visit AND log Tier-1 Panel & Inverter serial numbers to release Milestone 1 (50%).
  3. `My Solar Listings`: Publish a new Residential or Commercial solar plant directly to the marketplace.
  4. `Register as Certified Seller`: Apply with business info, Karachi areas, PEC license, AEDB category, and security bond (starts `pending` for live Admin approval).
