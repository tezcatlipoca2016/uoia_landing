# UOIA Website TODO

## Completed
- [x] Basic homepage layout with Solarpunk design
- [x] Hero section with animated badge and stats
- [x] Philosophy / STEAM / Pathways / Athletics / Community / Testimonials sections
- [x] CTA section with enrollment buttons
- [x] Athletics page (/athletics)
- [x] Database schema: programs, applications, scholarships, activity_log tables
- [x] Backend tRPC router: admissions, programs, scholarships procedures
- [x] Public Apply page (/apply) with multi-currency program selector
- [x] Student interest form with all fields
- [x] Admin Dashboard (/admin) with scholarship engine
- [x] Admissions pipeline management (status updates)
- [x] Scholarship assignment modal with percentage + custom amount
- [x] Program pricing editor (edit tuition per location/currency)
- [x] Scholarship types management view
- [x] Activity log per application
- [x] Owner notifications on new applications
- [x] Home page CTA buttons linked to /apply

## Pending
- [x] Parent portal (/portal) for families to track application by Lead ID
- [x] Navigation header with menu links across all pages (NavBar component with dropdowns)
- [x] Contact page (/contact)
- [x] About page (/about)
- [x] Acceptance letter / scholarship award letter PDF generation (printable modal in Admin Dashboard)
- [x] Family notification logging with activity log and owner alert (Log Family Notification button in Admin Dashboard)
- [x] Parent portal to track application status by Lead ID (duplicate - already implemented)

## Media Hub
- [x] Official UOIA logo as navbar icon and favicon
- [x] Media Hub / Gallery page (/media) with social feed embeds
- [x] YouTube channel embed with video grid
- [x] Instagram feed embed (EmbedSocial or Elfsight widget)
- [x] Facebook page embed
- [x] 10-year timeline / stats section
- [x] Add Media Hub link to NavBar with social platform dropdown

## Stripe Payment Integration
- [x] Add Stripe feature via webdev_add_feature
- [x] Configure STRIPE_SECRET_KEY and VITE_STRIPE_PUBLISHABLE_KEY secrets (auto-provisioned)
- [x] Create payment backend: checkout session creation for each program/currency
- [x] Create webhook handler for payment confirmation
- [x] Update database schema: add payments table to track transactions
- [x] Build PaymentSuccess page with next-steps and Lead ID display
- [x] Integrate payment UI into Apply page with program deposit selector
- [x] Multi-currency support: USD $1,500 / EUR €1,500 / GBP £1,500 / MXN $26,000
- [x] Link payment confirmation to admissions lead record
