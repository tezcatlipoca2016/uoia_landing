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

## CMS / Admin Backend (WordPress-like)
- [x] Database schema: blog posts, page content blocks, staff table, site settings (migrated)
- [x] Backend API: blog CRUD, page content CRUD, staff management, site settings (cmsRouter.ts)
- [x] Admin sidebar layout with role-based access (CMSLayout.tsx)
- [x] Blog/News manager with rich text editor (TipTap) — CMSBlogList.tsx + CMSBlogEditor.tsx
- [x] Page content editor (edit hero text, sections per page) — CMSPageContent.tsx
- [x] Admissions CRM panel (link to existing AdminDashboard from CMS sidebar)
- [x] Staff management (add, edit, deactivate, delete) — CMSStaff.tsx
- [x] Media library (upload and manage campus photos)
- [x] Site settings panel (contact info, social links, pricing) — CMSSiteSettings.tsx
- [x] CMS routes registered in App.tsx (/cms, /cms/blog, /cms/blog/:id, /cms/pages, /cms/staff, /cms/settings)
- [x] CMS link in NavBar (visible only to admin users)
- [x] Public Blog page (/blog) showing published posts with featured post + grid layout
- [x] Blog post detail page (/blog/:slug) with full rich text rendering
- [x] Blog link added to NavBar
- [ ] Integrate CMS content into public-facing pages (future: dynamic page content from DB)

## Sprint: Residency Sports VIP Integration
- [x] Add Residency Sports VIP link to Athletics dropdown in NavBar (opens in new tab)
- [x] Add Residency Sports VIP banner/button to Student Portal (/portal) — shown on landing state and after application lookup

## Future Enhancements
- [ ] Extend auth user roles beyond admin/user to support staff/content/admissions roles from the staff table
- [ ] CMSLayout: allow staff/content/admissions roles with section-level access restrictions
- [x] Public Blog page (/blog) showing published posts with full article view
- [x] Media library: upload and manage campus photos via S3 storage

## Sprint: Staff-Session CMS Media Authorization
- [x] Add a reusable verifier for the existing staff JWT session to the CMS router
- [x] Authorize CMS media listing, upload, and removal through admin staff sessions without relying on public OAuth
- [x] Align the CMS media-library interface guard with the intentional admin-only media policy
- [x] Add behavioral tests for allowed admin access, denied unauthenticated access, and denied non-admin staff access

## Sprint: CRM Fix + Image Upload + Spanish Toggle
- [x] Fix admissions CRM empty SelectItem value crash
- [x] Fix CRM status filter (treat 'all' as no filter)
- [x] Seed demo admission data (auto-seeded on first load)
- [x] Add image upload to blog editor (file picker + paste screenshot + drag and drop)
- [x] Add cover image upload button to blog editor sidebar
- [x] Add backend image upload procedure (cms.media.uploadImage)
- [x] Create LanguageContext with EN/ES translations for all pages
- [x] Add language toggle button to NavBar (desktop + mobile)
- [x] Translate Home.tsx hero, philosophy, STEAM, journey, athletics, community, testimonials, CTA
- [x] Language preference persisted to localStorage

## Sprint: CMS + CRM Spanish Translation
- [x] Add CMS and CRM translation keys to LanguageContext (EN + ES)
- [x] Wire useLanguage into CMSLayout sidebar navigation
- [x] Wire useLanguage into CMSDashboard
- [x] Wire useLanguage into CMSBlogList
- [x] Wire useLanguage into CMSBlogEditor
- [x] Wire useLanguage into CMSPageContent
- [x] Wire useLanguage into CMSStaff
- [x] Wire useLanguage into CMSSiteSettings
- [x] Wire useLanguage into AdminDashboard (CRM)

## Polyglot Program (LIOTA / Language Institute of the Americas)
- [x] Fix LanguageContext syntax error (stray placeholder key)
- [x] Research LIOTA Institute books and Language Institute of the Americas
- [x] Build /polyglot public program page
- [x] Add Polyglot link to NavBar Academy dropdown (implemented in the streamlined Programs grouping)
- [x] Add EN/ES translations for Polyglot page

## Sprint: LIOTA-Led Polyglot Story
- [x] Review LIOTA’s published language-program approach and recommended public positioning
- [x] Identify English, Spanish, Portuguese, and French as LIOTA-led language offerings on the Polyglot page
- [x] Add a clear UOIA × LIOTA partnership story and language-specialist team description
- [x] Validate the updated Polyglot page, add regression coverage, and save a checkpoint

## Sprint: Attributed LIOTA Partner Data
- [x] Add LIOTA’s published program statistics with explicit source attribution and links
- [x] Keep LIOTA partner data visually and verbally separate from Universal One learning metrics
- [x] Do not copy individual customer reviews, reviewer names, quotations, or ratings
- [x] Validate all partner-data source labels and save a checkpoint

- [x] Fix portal tracking: allow lookup by Lead ID OR email (either one sufficient)
- [x] Update Contact page with real address (Calle 18 101, 97345 Conkal, Yucatán) and phone (990 101 4135)

## AI Academy & Polyglot Program Pages
- [x] Build /polyglot public program page (LIOTA Institute books + Language Institute of the Americas)
- [x] Verify /ai-academy includes morning focused blocks, afternoon S.T.E.A.M. electives, and a clear online-learning pathway
- [x] Add both pages to NavBar Academy dropdown (implemented in the streamlined Programs grouping)
- [x] Add EN/ES translations for both new pages
- [x] Add regression coverage for the complete AI Academy morning, electives, and online-learning pathway

## STEAM & Gamer Camps
- [ ] Upload Summer STEAM Camp flyer image to CDN
- [ ] Build dedicated /camps page with all four seasonal sessions
- [ ] Show MX$1,500/week pricing, 9AM–1PM Mon–Fri, limited spots
- [ ] Add Camps link to NavBar Academy dropdown
- [x] Update Mérida tuition to MX$15,000/month in all displayed locations

## Sprint: 7 New Campus Photos Placed
- [x] Upload 7 new campus photos to CDN (playground_nature, medal_girl, chess_tournament, taekwondo, botany_garden, mural_art, guitar_music)
- [x] Home.tsx: playground_nature placed in philosophy/nature section
- [x] Home.tsx: mural_art placed in community section
- [x] Athletics.tsx: Add "Campus Life in Action" photo gallery section with medal_girl and taekwondo images
- [x] AIAcademy.tsx: Add "STEAM Campus Life" photo gallery section with chess_tournament, botany_garden, and guitar_music images
- [x] About.tsx: Add campus gallery section with mural_art image in Global Community context

## Sprint: STEAM Curriculum Page
- [x] Extract content from S.T.E.A.M._The_Future_of_Education_in_Mexico.pdf
- [x] Build /steam-curriculum page (SteamCurriculum.tsx) with all PDF sections
- [x] Register /steam-curriculum and /steam routes in App.tsx
- [x] Update NavBar Academy dropdown: STEAM Curriculum now links to /steam-curriculum

## Sprint: Polyglot Program Page
- [x] Build /polyglot page (Polyglot.tsx) converting WebWave HTML to React/Tailwind
- [x] Sections: Hero, Methodology, 6 Languages, 3 Audience Tracks, 8 Features, Community, Pricing, Final CTA
- [x] Register /polyglot and /polyglot-program routes in App.tsx
- [x] NavBar Polyglot Program link already pointed to /polyglot (confirmed)

## Sprint: Gap Year Program Page
- [x] Build /gap-year page (GapYear.tsx) with Hero, Overview, 3 Destination Tracks, Who It's For (international vs national), Program Details, Application CTA
- [x] Register /gap-year route in App.tsx
- [x] Update NavBar Academy dropdown Gap Year link to /gap-year

## Sprint: Scholarship Affordability on Apply Page
- [x] Add new columns to applications schema: scholarshipRequest (boolean), monthlyBudget (varchar), scholarshipEssay (text), gradesDescription (varchar), extracurriculars (text)
- [x] Run pnpm db:push to migrate the new columns
- [x] Add Section 4 "Scholarship Consideration" to the Apply form
- [x] Update admissions.submit tRPC procedure to accept and store the new fields
- [x] Show scholarship request data in AdminDashboard application detail view

## Sprint: $99 Application & Assessment Fee
- [x] Add assessment fee Stripe checkout procedure to payment router (assessmentFee product, $99 USD)
- [x] Add assessment fee payment card to Apply page shown after successful form submission
- [x] Update PaymentSuccess page to explain assessment scheduling (Math, Reading EN/ES, Typing, Art, Writing)
- [x] Link assessment fee payment to the lead record in the database

## Sprint: Schedule a Visit
- [x] Add "Schedule a Visit" card to Apply page submitted state (shown alongside the $99 assessment fee card as a two-path choice)
- [x] Build /schedule-visit page with a visit booking form (date picker, time preference, campus location, parent/student info)
- [x] Register /schedule-visit route in App.tsx
- [x] Store visit requests in the database and notify owner

## Sprint: Weekly Journal Portal Integration
- [x] Add journals and journalReviews tables to Drizzle schema
- [x] Run pnpm db:push to migrate journal tables
- [x] Add journal tRPC procedures: submit, list, get, review, forwardToParent
- [x] Build StudentJournal.tsx page with journal list dashboard and submission form
- [x] Build JournalEntry.tsx view page for reading a past entry
- [x] Add "Weekly Journal" tab to Student Portal sidebar
- [x] Add "Journal Review" tab to Admin Dashboard
- [x] Wire /student/journal, /student/journal/new, /student/journal/:id routes in App.tsx
- [x] Run TypeScript check and save checkpoint

## Sprint: Staff Login System (/admin access for admins & teachers)
- [x] Add staffAccounts table to schema (id, name, email, passwordHash, role: admin|teacher, isActive, createdAt)
- [x] Push DB migration for staffAccounts
- [x] Add staffAuth tRPC procedures: login (email+password → JWT cookie), logout, me, list, create, toggleActive, resetPassword, seedAdmin
- [x] Build /admin/login page with email+password form (dark teal design)
- [x] Build /admin/setup page for first-time admin seeding
- [x] Protect /admin route with StaffGuard component (redirect to /admin/login if not authenticated)
- [x] Add Staff Management tab to Admin Dashboard (create/edit/deactivate staff accounts)
- [x] Role-based access: admin sees all tabs, teacher sees only Journal Review tab
- [x] Logout button in Admin Dashboard header for staff sessions

## Sprint: Returning Students Re-Enrollment
- [x] Add returning student fields to applications schema: isReturning, studentId (existing), currentTuition, enrollmentYear, yearsEnrolled
- [x] Run pnpm db:push for returning student schema changes
- [x] Update admissions.submit tRPC procedure to accept returning student fields
- [x] Build Returning Student toggle at top of Apply form (new vs returning family)
- [x] Returning family path: pre-fill skip notice, Student ID lookup field, current tuition input
- [x] Live 6% annual increase calculator showing next year tuition and multi-year projection table
- [x] Admin Dashboard: show isReturning badge and tuition history in application detail view

## Sprint: Returning Students Enhancements
- [x] Add returningStudents JSON column to applications schema (multi-student array: name, previousTuition, nextTuition)
- [x] Add returningDocumentKeys JSON column for uploaded file S3 keys
- [x] Add scholarshipAttendanceViolation boolean + attendanceViolationDetails text columns
- [x] Run pnpm db:push for new columns
- [x] Add tooltip on 6% projection header explaining facility upgrades and inflation
- [x] Add optional document upload field (medical records / expired passports) with S3 storage
- [x] Multi-student family UI: add/remove students, per-student previous tuition + 6% next year calculation
- [x] Scholarship attendance compliance question (yes/no + details if yes)
- [x] Update admissions.submit backend to accept new fields
- [x] Update Admin Dashboard to show multi-student list, uploaded documents, and attendance flag

## Sprint: Liota Camps Integration
- [x] Add "Camps" nav item to NavBar with dropdown listing camp types linking to liotacamps.com
- [x] Add Liota Camps feature card/button on the homepage

## Sprint: Careers / Recruitment Page
- [x] Create /careers page with Lead Learning Guide job posting (bilingual ES/EN)
- [x] Add Careers link to Academy dropdown in NavBar (implemented as “Join Our Team” in the streamlined About grouping)
- [x] Register /careers route in App.tsx

## Sprint: Staff / Work With Us Application on /apply
- [x] Add staffApplications table to DB schema (name, email, phone, positionInterest, cvKey, coverLetter, status, createdAt)
- [x] Run pnpm db:push for staffApplications table
- [x] Add staffApplications tRPC procedures: submit, list (admin), updateStatus
- [x] Add "Work With Us" tab/section toggle to /apply page (Student Enrollment vs Staff Application)
- [x] Staff application form: full name, email, phone, position interest dropdown, CV upload (PDF), cover letter textarea
- [x] Notify admin on new staff application submission
- [x] Show staff applications in Admin Dashboard (💼 Staff Applications tab)

## Sprint: Google (Gmail) OAuth for Admin Login
- [x] Add adminGoogleAccounts table to DB schema (id, email, name, googleId, role: admin|teacher, isActive, addedBy, lastLoginAt, createdAt)
- [x] Run pnpm db:push for adminGoogleAccounts table
- [x] Build Google OAuth backend: /api/admin/auth/google (initiate), /api/admin/auth/google/callback (exchange code, set staff JWT cookie)
- [x] Whitelist logic: only pre-approved Google emails can log in (managed in Admin Dashboard)
- [x] Add "Sign in with Google" button to /admin/login page (Google-branded blue button)
- [x] Add 🔑 Google Admins tab to Admin Dashboard (add/remove/toggle/role-change whitelisted Gmail accounts)
- [x] How-it-works instructions panel in Google Admins tab
- [ ] Activate with real credentials: add GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET in Settings → Secrets

## Sprint: Email Compose Enhancements (Rich Text, CC/BCC, Preview)
- [x] Install TipTap rich text editor packages (@tiptap/react, @tiptap/starter-kit, @tiptap/extension-link, @tiptap/extension-underline, @tiptap/extension-text-align)
- [x] Build RichTextEditor component with toolbar: Bold, Italic, Underline, Link, Bullet List, Ordered List, Text Align, Clear Formatting
- [x] Wire RichTextEditor into EmailTemplatesPanel (replace Textarea body field)
- [x] Wire RichTextEditor into ReplyEmailPanel compose area (replace Textarea body field)
- [x] Add CC field (comma-separated emails) to ReplyEmailPanel compose panel
- [x] Add BCC field (comma-separated emails) to ReplyEmailPanel compose panel
- [x] Update email.send tRPC procedure to accept cc and bcc arrays and pass them to Resend
- [x] Update emailLogs schema to store cc and bcc fields (pnpm db:push)
- [x] Build EmailPreviewModal component: renders full branded HTML (header + body + footer) with all placeholders replaced, shown in an iframe or safe HTML div
- [x] Add "Preview" button to ReplyEmailPanel compose panel that opens EmailPreviewModal
- [x] Add "Preview" button to EmailTemplatesPanel create/edit form
- [x] Run TypeScript check (0 errors) and tests (17/17 passing)
- [x] Save checkpoint

## Sprint: Home Page Redesign (AI Academy Visual Language)
- [x] Redesign hero section: dark gradient background, tighter headline, animated stat badges, stronger CTA pair
- [x] Add "Day in the Life" preview section: condensed Pomodoro-style morning schedule grid (5 blocks)
- [x] Build program cards section: AI Academy, Polyglot Institute, Gap Year, Athletics, Summer Camps — vivid gradient cards with icon, tag, skills list, and CTA
- [x] Preserve existing sections below (stats bar, testimonials, newsletter) with updated styling to match new visual language
- [x] TypeScript check (0 errors) and tests (17/17 passing)
- [x] Save checkpoint

## Sprint: Home Page Light Theme + Video Carousel
- [x] Switch Home.tsx from dark (#0a0f1a) to light/warm background (white, teal-50, purple-50 gradients)
- [x] Update all text colors, card backgrounds, borders, and section dividers to match light theme
- [x] Build VideoCarousel component: YouTube Shorts embed (portrait 9:16), auto-play on hover, prev/next arrows, dot indicators
- [x] Add 4 videos: 3 student testimonials + 1 director video (80K9XKw1y0M)
- [x] Insert VideoCarousel section on Home page between hero stats and philosophy section
- [x] TypeScript check (0 errors) and tests (17/17 passing)
- [x] Save checkpoint

## Sprint: Program Stats Credibility Section
- [ ] Upload 4 stat infographic images to webdev storage
- [ ] Build ProgramStats component: animated number counters (40,538 learning minutes, 3,843 lessons, 1,316 skills mastered, 73,496 math questions, 75.54% accuracy, 17,724 reading passages)
- [ ] Add subject icons row: Mathematics, Science, Biology, Physics, World History, Reading, Writing, Grammar, Economics, Computer Science
- [ ] Add Duolingo English score bar chart (inline SVG/CSS bars): 6 Upper Intermediate students (90-160), 7 Intermediate (60-89), rest Basic — with color-coded legend
- [ ] Add Reading Growth chart: Sep-Dec baseline 1,200/mo → Jan-June +12% monthly compounding → 17,724 total
- [x] Insert ProgramStats section on Home page between video carousel and Day in the Life
- [x] Insert condensed version on AI Academy page
- [x] TypeScript check (0 errors) and tests (17/17 passing)
- [x] Save checkpoint

## Sprint: Program Stats Alignment
- [x] Align the language-score and 1:1 review metric cards with the primary Program Stats row on responsive widths
- [x] Verify the Program Stats component at tablet, desktop, and mobile sizes; add regression coverage and save a checkpoint

## Sprint: Two-Hour Results-Led Learning Proof
- [x] Reframe the Program Stats section around UOIA’s focused two-hour ed-tech learning model and its verified output metrics
- [x] Present a clear, non-comparative explanation of how focused adaptive blocks differ from a conventional longer school day
- [x] Improve the visual hierarchy so results and the two-hour model communicate immediately
- [x] Align all Program Stats metric cards within the redesigned results section
- [x] Verify the results-led section at desktop and mobile sizes, add regression coverage, and save a checkpoint

## Sprint: Active Locations & Pricing Correction
- [x] Remove all public references to England and Vienna, Austria as active UOIA network locations
- [x] Retain Mérida, Mexico; Dallas, USA; and Denver, Colorado, USA as the active public locations
- [x] Present the Mérida monthly options in the requested order: MX$15,000 day student, MX$25,000 residential with housing, then Scholarships / Becas
- [x] Add the Denver program cost of USD $1,500 per month for five months only in the correct Denver program context
- [x] Validate public location and pricing copy, add regression coverage, and save a checkpoint

## Sprint: AI Academy Electives Expansion — Three Tracks
- [x] Add new electives: Graphic Design, Video Production & Editing, YouTube Channel Management, Podcast & Blog Studio, Photography, Animation & Motion Graphics, 3D Printing & Design, Drone Piloting, AI & Prompt Engineering, Vibe Coding, Public Speaking & Debate, Cooking & Nutrition Science, Mindfulness & Emotional Intelligence
- [x] Reorganize electives section into three tracks: Elementary (6-week rotation wheel), Middle School (student-selected), High School (student-selected)
- [x] Elementary wheel: visual carousel/grid showing all subjects rotating every 6 weeks with exposure-focused messaging
- [x] Middle School: student-choice card grid with subject cards
- [x] High School: student-choice card grid with deeper/advanced subject cards
- [x] TypeScript check (0 errors) and tests (17/17 passing)
- [x] Save checkpoint

## Bug Fixes: Select.Item Crash + Elizabeth CMS Access
- [x] Fix all empty string Select.Item value props across AdminDashboard and other pages
- [x] Fix Elizabeth's CMS access — ensure staffRole column maps correctly through JWT so role-based guards work
- [x] TypeScript check (0 errors) and tests (17/17 passing)
- [x] Save checkpoint

## New Feature: Track Selection Form
- [x] Add trackSelections table to drizzle/schema.ts (studentName, gradeLevel, parentName, contactEmail, whatsapp, choice1, choice2, choice3, intensiveBlock, priorExperience, deviceConfirmed, parentSignature, submittedAt)
- [x] Run pnpm db:push for trackSelections table
- [x] Add trackSelections.submit public tRPC procedure (validates no duplicate choices, saves to DB, notifies owner)
- [x] Add trackSelections.list admin-only tRPC procedure (returns all submissions sorted by date)
- [x] Build multi-step TrackSelection page (/track-selection): Step 1 Student & Parent Details, Step 2 Track Choices (3 dropdowns, no duplicates), Step 3 Time Block Preference, Step 4 Experience & Confirmation, Step 5 Success screen
- [x] Track choices: 7 STEAM tracks with emoji icons and descriptions, validation prevents selecting same track twice
- [x] Add /track-selection route to App.tsx
- [x] Add Track Selections tab to Admin Dashboard with table (name, grade, choices, date) and CSV export
- [x] Add "Select Your Tracks" link to Apply page and NavBar Apply dropdown
- [x] TypeScript check (0 errors) and tests passing
- [x] Save checkpoint

## Sprint: Student Portal Discoverability
- [x] Confirm the active student-portal route and current public access points
- [x] Add a clear student portal link to the streamlined parent-friendly navigation if absent
- [x] Validate the student portal route and report the direct link

## Sprint: Homepage Student Portal Banner
- [x] Add a prominent, accessible Student Portal banner or call to action to the public homepage
- [x] Keep the banner destination aligned with the existing external Student Portal login
- [x] Validate the banner on desktop and mobile, add regression coverage, and save a checkpoint

## Sprint: Admissions Role + Tour Scheduling Admin View
- [x] Add 'admissions' role to staffAccounts schema enum (admin | teacher | admissions)
- [x] Run pnpm db:push to migrate staffAccounts role enum
- [x] Update staffAuth tRPC procedures to accept 'admissions' role in create/resetPassword/toggleActive
- [x] Update Elizabeth's account role from 'teacher' to 'admissions' via seedAdmin or resetPassword procedure
- [x] Update AdminDashboard tab visibility: admissions role sees pipeline, trackSelections, visitRequests, staffApps tabs (not programs/scholarships/staff/googleAdmins/emailTemplates)
- [x] Update role badge in AdminDashboard header to show "Admissions" for admissions role
- [x] Add visitRequests.list tRPC procedure (admin + admissions can access)
- [x] Add visitRequests.updateStatus tRPC procedure (admin + admissions)
- [x] Add 🗓️ Tour Requests tab to AdminDashboard: table with parent name, email, phone, student, preferred date/time, visit type, status, notes; status workflow (pending → confirmed → completed → cancelled)
- [x] TypeScript check (0 errors) and tests passing
- [x] Save checkpoint

## Sprint: Custom Domain Restoration
- [x] Restore `universaloneacademy.com` and `www.universaloneacademy.com` custom domain routing
- [x] Verify the restored custom domain serves the current published UOIA website

## Sprint: Scholarship-First Mérida Tuition Display
- [x] Move Scholarships / Becas Available content above all Mérida tuition options
- [x] Make residency and onsite campus tuition cards expandable so pricing remains hidden until the family clicks an option
- [x] Preserve clear housing inclusions and scholarship pathways after an option is expanded
- [x] Add test coverage and verify the interaction at desktop and mobile sizes

## Sprint: ESL & STEAM International Coach Training
- [x] Produce a current report of every user with admin access, including staff and Google-admin records
- [x] Inspect the supplied LIOTA marketing kit and prepare approved web assets for upload
- [x] Build a co-branded ESL & STEAM International Coach Training page with the five-month Mexico study phase and one-month U.S. campus residency
- [x] Explain Dallas or Denver residency benefits: campus room and board included; participants arrange and pay for their own flights
- [x] Add clear eligibility language: participant must independently obtain appropriate U.S. travel authorization and remain current on five monthly payments before a residency placement is confirmed
- [x] Include coach-training expectations, professional conduct, attendance, equipment responsibility, and student confidentiality requirements
- [x] Add the program route and a clear navigation entry
- [x] Run TypeScript checks and tests, then save a checkpoint

## Sprint: Public UOIA Company Information Chat
- [x] Inventory approved UOIA, LIOTA, program, admissions, visit, and contact content for the chat agent knowledge base
- [x] Add a server-side AI chat procedure that only answers from approved company information and clearly escalates unsupported questions to Admissions
- [x] Build a public floating chat interface with conversation history, suggested questions, loading state, and links to relevant site pages
- [x] Add a concise privacy notice and prohibit the chat from collecting sensitive documents, passwords, payment details, or immigration advice
- [x] Add Vitest coverage for the chat procedure’s access and response contract
- [x] Run TypeScript checks and tests, then save a checkpoint

## Sprint: UOIA Guide Welcome & Tour Prompts
- [x] Add visible quick-reply buttons for application guidance and the ESL & STEAM International Program
- [x] Add a one-time UOIA Guide welcome popup that highlights the ESL & STEAM International Program
- [x] Update agent instructions to invite a visitor requesting a tour to share an email address voluntarily so Admissions can coordinate follow-up
- [x] Add privacy-preserving unit tests for tour email guidance and quick-reply UI behavior
- [x] Run tests and production build, then save a checkpoint

## Sprint: UOIA Guide Tour Scheduling Enhancements
- [x] Add a direct Apply Now button to the UOIA Guide welcome popup
- [x] Add a persistent minimize control so visitors can hide the chat widget while reading
- [x] Show tour date and time inputs only after a visitor enters a valid email address
- [x] Prefill email, preferred date, and preferred time in the existing Schedule a Visit form without storing these fields in chat
- [x] Run tests and production build, then save a checkpoint

## Sprint: UOIA Guide Language & Response Feedback
- [x] Add an in-widget English/Spanish language toggle with translated chat interface labels and prompts
- [x] Send the selected language preference to the agent so its replies consistently match the widget language
- [x] Add an accessible animated typing indicator while the agent generates a response
- [x] Add automated coverage for language preference forwarding and typing-state behavior
- [x] Run tests and production build, then save a checkpoint

## Sprint: Academy Navigation Order
- [x] Move AI Academy ahead of STEAM Curriculum in the Academy navigation menu
- [x] Validate the navigation build and save a checkpoint

## Sprint: AI Academy Promotion & Reusable Skill
- [x] Add a visible Featured badge to the AI Academy navigation entry
- [x] Add a dedicated “Tell me about the AI Academy” UOIA Guide quick reply in both English and Spanish
- [x] Add a light, homepage AI Academy featured section with programs, key learning elements, and a clear call to action
- [x] Create and validate a reusable skill documenting the AI Academy promotion workflow for future program campaigns
- [x] Run tests and production build, then save a checkpoint

## Sprint: Gap Year Campus Visuals
- [x] Review the Gap Year page and identify campus visual placements and supporting copy
- [x] Generate original visual assets for the Dallas and Denver campus experiences
- [x] Upload campus visuals to project storage and integrate them into the Gap Year page
- [x] Run tests and production build, then save a checkpoint

## Sprint: Full-Site Spanish Language Toggle
- [x] Audit public pages and shared components for hard-coded English copy outside the language context
- [x] Ensure the global language control persists and re-renders all public components consistently
- [x] Translate all public navigation, shared interface controls, and public-page copy into Spanish
- [x] Verify Spanish toggle behavior across primary public routes and mobile navigation
- [x] Run tests and production build, then save a checkpoint

## Sprint: Bilingual Chat, Gap Year Gallery & Language Transition
- [x] Ensure UOIA Guide sends the active website language to the agent for every response
- [x] Add an interactive, accessible student-life gallery below the Gap Year destination visuals
- [x] Add a smooth language-switch fade transition that does not obstruct navigation or form interaction
- [x] Add or update automated coverage for language forwarding and gallery data
- [x] Run tests and production build, then save a checkpoint

## Sprint: Live-Site Evaluation
- [x] Review the main public visitor journey and primary program, admissions, and bilingual routes
- [x] Score visual quality, clarity, conversion readiness, navigation, accessibility, and trust signals
- [x] Deliver a prioritized evaluation with practical next improvements

## Sprint: Core Conversion & Trust Improvements
- [x] Replace machine-translated core-page content with native Spanish copy on the AI Academy, Gap Year, Apply, homepage, and shared navigation/footer
- [x] Add a guided admissions pathway step before pricing and form fields, with clear program-fit summaries
- [x] Present only selected-program pricing and explain cadence, inclusions, and next steps before personal-data collection
- [x] Add evidence and scope notes to high-impact academic, placement, residency, and visa-related claims
- [x] Test the English and Spanish admissions flow and save a checkpoint

## Sprint: Chat Language Sync & Admissions Progress
- [x] Synchronize UOIA Guide welcome, quick replies, and fallback text with the active global website language
- [x] Add a clear, accessible progress bar to the program-first admissions experience
- [x] Test language switching and admissions progress states, then save a checkpoint

## Sprint: About Page Team Profiles
- [x] Add the five currently named team members to the About page with role descriptions
- [x] Generate and upload cohesive illustrated avatars for the named team members
- [x] Build and validate the responsive About-page team section
- [x] Run tests and production build, then save a checkpoint

## Sprint: Expand About Page to Nine Educators
- [x] Add title-only Capoeira and Mathematics & Robotics instructor profiles with illustrated avatars
- [x] Add Miss Felecia as Botany Instructor with an illustrated avatar
- [x] Add Alex as Physical Education Instructor with an illustrated avatar
- [x] Validate the responsive nine-person About-page team layout
- [x] Run tests and production build, then save a checkpoint

## Sprint: Verify New Team Profiles
- [x] Verify the Capoeira, Mathematics & Robotics, Miss Felecia, and Alex profiles plus their avatar references in the current About page
- [x] Deliver the current checkpoint containing the expanded team roster

## Sprint: Leadership & Program Directors
- [x] Add Dixie Aragon, Bob Davis, Earl Garland, Yosef Bennett, Adan Aviles, Wynton Bernard, Walter Bernard, and Tonatiuh Xail Davis to the About-page leadership roster
- [x] Generate matching illustrated avatars for the eight leadership and program-director profiles
- [x] Include Dallas, Denver, Baja California, USA/Mexico, and North American Operations location labels where provided
- [x] Validate the responsive expanded leadership roster and save a checkpoint

## Sprint: Representative Educator Avatars
- [x] Review the complete About-page roster and existing avatar references
- [x] Replace all educator visuals with cohesive illustrated portraits that respectfully reflect the stated identities
- [x] Create African American portrait illustrations for Teacher Felecia and Yosef
- [x] Create Afro-Latino portrait illustrations for Buba and Tonatiuh
- [x] Create Latino portrait illustrations for the remaining named educators
- [x] Integrate the revised avatar URLs into the About page and validate the roster at desktop and mobile sizes
- [x] Run tests and save a checkpoint

## Sprint: Three Global Campuses
- [x] Refine the About page campus section to list only Mérida, Mexico; Dallas, USA; and Denver, USA
- [x] Update the campus descriptions and visual cards so they align with the page’s design language
- [x] Validate the responsive About page and save a checkpoint

## Sprint: Parent-Friendly Navigation Cleanup
- [x] Audit current desktop and mobile navigation for redundant or confusing parent-facing entries
- [x] Consolidate public navigation into clear program, admissions, and about/contact groupings
- [x] Retain access to all core public pages while reducing visible top-level menu clutter
- [x] Validate desktop and mobile menu behavior, then save a checkpoint

## Sprint: Future-Ready Family Positioning
- [x] Reframe homepage messaging around individualized mastery rather than traditional seat-time schooling
- [x] Add an evidence-aware explanation of UOIA’s focused academic blocks, progress visibility, and mastery approach
- [x] Introduce clear pathways for families seeking a Mérida campus experience or flexible online learning
- [x] Emphasize daily language learning and an international peer community without unsupported outcome promises
- [x] Add high-intent calls to action for campus tours, admissions, and family conversations
- [x] Validate the repositioned homepage on desktop and mobile, then save a checkpoint

## Sprint: Spanish Localization of Future-Ready Homepage
- [x] Audit the new future-ready homepage sections for English copy that appears in Spanish mode
- [x] Add native Spanish copy for all remaining pathway, AI Academy, and daily-learning messages
- [x] Validate English and Spanish homepage states, add regression coverage, and save a checkpoint

## Sprint: AI Academy Priority & Real Community Content
- [x] Review the official UOIA Facebook page for real public posts or reviews suitable for attribution and reuse
- [x] Move the AI Academy and focused two-hour ed-tech learning model into the first public homepage viewport
- [x] Explain the academic approach with verified program metrics and precise, non-comparative language
- [x] Add usable, attributable public Facebook community content only when permission and source context are clear
- [x] Validate desktop and mobile homepage hierarchy, add regression coverage, and save a checkpoint

## Sprint: Spanish S.T.E.A.M. Terminology
- [x] Replace Spanish-facing “VAPOR” labels with “S.T.E.A.M.”
- [x] Verify the corrected label in the public Spanish homepage view and save a checkpoint

## Sprint: Public Testimonial Compliance
- [x] Audit public website copy for hard-coded customer testimonials, names, or ratings
- [x] Remove fabricated reviews and ratings from all public components
- [x] Replace removed testimonials with compliant links to recorded community stories or factual school information
- [x] Add regression coverage and verify the updated public pages

## Sprint: Authentic Community Slideshow & Social Media
- [x] Upload the six supplied UOIA student and community photos to project storage
- [x] Build an accessible, auto-rotating homepage slideshow with pause, previous, next, and slide-selection controls
- [x] Use factual captions for the supplied campus, makerspace, athletics, and community photos
- [x] Add a polished social-media area with official Facebook and Instagram links
- [x] Validate the slideshow and social links at desktop and mobile sizes, add tests, and save a checkpoint

## Sprint: Live Facebook Recommendations
- [x] Add a dynamic, source-attributed Facebook recommendations area linking to the official UOIA reviews page
- [x] Do not hard-code reviewer quotations, names, or ratings on the UOIA website
- [x] Validate the Facebook review link and source context, add regression coverage, and save a checkpoint

## Sprint: Professional Domain Email Configuration
- [ ] Identify the active mailbox provider and source of the domain-not-authorized sending error
- [ ] Provide the Namecheap DNS records and provider-side settings required for professional outbound and inbound mail
- [ ] Document safe coexistence between the mailbox provider, Manus website hosting, and Resend website sending
- [ ] Provide a live test checklist for buba@universaloneacademy.com and new staff addresses

## Sprint: Live Namecheap Email Setup
- [ ] Inspect the signed-in Namecheap domain, Advanced DNS, and Private Email subscription state
- [ ] Produce an exact non-disruptive DNS change set for professional email delivery
- [ ] Obtain confirmation before applying any external DNS or mailbox changes
- [ ] Verify the mailbox send/receive setup and Resend domain-sending coexistence

## Sprint: CEFR English Placement Assessments
- [x] Define original Elementary, Middle School, and High School assessment blueprints aligned to CEFR A1–C2
- [x] Write age-appropriate original diagnostic questions and scoring bands for each assessment
- [x] Build a bilingual interactive placement-test page with age-band choice, progress, and CEFR results
- [x] Add a clear assessment limitation note and admissions follow-up path
- [x] Test assessment scoring and production build, then save a checkpoint

## Sprint: Meta Pixel Advertising Measurement
- [x] Add Meta Pixel ID 1626385908570082 to public-page initialization
- [x] Verify the PageView event initializes on the public site without affecting private admin routes
- [x] Build and test the project, then save a checkpoint

## Sprint: Team Budget Worksheet Dashboard Access
- [x] Upload the approved two-page team budget worksheet to project storage for secure application use
- [x] Add a printable Team Budget Worksheet resource card to the authenticated family application portal
- [x] Add an authorized staff-dashboard resource card for the Team Budget Worksheet
- [x] Preserve staff-session authorization and avoid public marketing-site exposure
- [x] Add regression coverage, validate the access paths, and save a checkpoint

## Sprint: Family Pathway Flyer Prompts
- [x] Write an on-brand UOIA Worldschooling flyer prompt
- [x] Write an on-brand UOIA Homeschooling flyer prompt
- [x] Write an on-brand UOIA Montessori flyer prompt
- [x] Deliver the three prompts for visual generation or marketing review

## Sprint: Community Media Frame Fill
- [x] Remove the unused side margin in the homepage community Facebook media frame
- [x] Ensure the embedded media fills the available responsive frame width
- [x] Add regression coverage, visually verify the layout, and save the fix

## Sprint: Hero Pathway Card Placement
- [x] Move the AI Academy and Student Portal cards from above the hero headline to below the hero video
- [x] Keep the two cards aligned in one responsive row below the visual
- [x] Verify the reorganized desktop and mobile hero, add regression coverage, and save the update

## Sprint: Hero Card Clearance Refinement
- [x] Reposition the floating campus-community badge so it does not overlap the pathway cards beneath the hero video
- [x] Verify the visual clearance at desktop and mobile sizes, then save the refinement

## Sprint: Side-by-Side Social Community Sliders
- [x] Add an official Instagram-linked UOIA photo slider beside the Facebook community feed
- [x] Retain the source-attributed Facebook feed and avoid copied reviews or invented social content
- [x] Verify the responsive two-channel social layout, add regression coverage, and save the update

## Sprint: Extended Instagram Community Slider
- [x] Expand the Instagram slider beyond its initial three-photo rotation using authentic UOIA images already in project storage
- [x] Preserve accessible previous, next, and slide-selection controls for the extended image set
- [x] Verify the longer rotation, add regression coverage, and save the update

## Sprint: YES Yucatán University Tours Carousel
- [x] Add the 13 supplied YES Yucatán English Summit photos to project storage for website use
- [x] Build a bilingual University Tours carousel explaining the AI and language-acquisition English learning presentation
- [x] Add accessible photo navigation and factual event captions without unsupported claims
- [x] Verify the carousel, add regression coverage, and save the update

## Sprint: UOIA Seeker Brand Integration
- [x] Upload the supplied UOIA Seeker mascot and refreshed crest to project-managed storage
- [x] Add an accessible, bilingual UOIA Seeker brand feature to the public homepage
- [x] Preserve the current navigation identity while introducing the mascot as a warm supporting brand element
- [x] Verify responsive mascot presentation, add regression coverage, and save the update

## Sprint: Multi-Platform Student Recruitment Content Calendar
- [x] Create a 12-week Meta, X, YouTube, and TikTok marketing calendar for UOIA student recruitment
- [x] Define platform-specific content formats, audience segments, CTAs, and weekly production cadence
- [x] Include verified timely education, AI, language-learning, cultural, and global-event hooks
- [x] Provide reusable post concepts using existing UOIA photos, videos, campus moments, and factual program content

## Sprint: CRM Internal Management Localization
- [x] Localize staff account controls, account status feedback, role labels, and localized login dates
- [x] Localize Google administrator whitelist controls, guidance, confirmations, and role management
- [x] Localize email-template management forms, category filters, metadata, confirmations, and feedback
- [x] Add regression coverage for the translated internal CRM panels without changing staff permissions or email behavior

## Sprint: Polyglot Partnership Hero Localization
- [x] Add Spanish partnership, language-offering, partner-data, and call-to-action copy to the priority Polyglot hero
- [x] Preserve explicit UOIA × LIOTA attribution and partner-data source context in both languages
- [x] Add regression coverage and validate the bilingual hero without changing program facts

## Sprint: Live Social Feeds & University Tour Image Framing
- [x] Make the Facebook timeline view scrollable so families can browse current official posts
- [ ] Connect an authorized Instagram latest-media feed when account access is available, with a clear official-profile fallback until then
- [x] Correct University Tours photo framing so portraits and heads are visible without distortion
- [x] Verify desktop and mobile social-media freshness and carousel image framing, then save the update

## Sprint: Compact Admissions Route Selection
- [x] Move the Step 1 route-selection module higher in the admissions flow
- [x] Move the Mérida tuition module directly under its route-selection heading for a shorter completion path
- [x] Preserve the existing tuition reveal, scholarship, and student-form behavior across desktop and mobile
- [x] Verify the refined admissions layout, add regression coverage, and save the update

## Sprint: Mérida Day-Student Free Exploration
- [x] Make the MX$15,000 day-student option visibly recommended as the primary Mérida pathway
- [x] Add a clear “click here / start free” indicator confirming that no payment or personal information is required to explore
- [x] Preserve the existing route-selection, tuition, scholarship, and admissions-form behavior
- [x] Verify the low-friction entry path, add regression coverage, and save the update

## Sprint: Four-Hour Online Academy
- [x] Add a four-hours-per-day Online Academy program at US$199/month to the active program records
- [x] Display a clear MXN equivalent alongside the USD monthly tuition with an exchange-rate note
- [x] Add the Online Academy as an easy-to-select admissions pathway without disrupting Mérida or residency choices
- [x] Update approved public program references and validate the bilingual admissions flow, then save the update

## Sprint: LIOTA × UOIA Merchandise Catalogue
- [x] Upload the supplied LIOTA and UOIA merchandise images to project-managed storage
- [x] Build a bilingual `/merch` catalogue page showing shirts at MX$250 and hats at MX$150
- [x] Add a clear inquiry action without enabling purchase checkout or implying product availability beyond the supplied catalogue
- [x] Add a public navigation entry, verify desktop and mobile layouts, test, and save the update

## Sprint: Merchandise Stripe Checkout
- [x] Define secure LIOTA × UOIA merchandise product and order data for Stripe Checkout
- [x] Add product selection and a bilingual Stripe checkout action to the merchandise catalogue
- [x] Handle payment confirmation safely without storing payment-card data locally
- [x] Add regression coverage, test the checkout path in Stripe’s configured test environment, and publish the update

## Sprint: Merchandise Book Expansion
- [x] Prepare the supplied L2 Español and Magicbook book covers as managed catalogue assets
- [x] Add both books at MX$500 each and complete the three-row, three-column merchandise grid
- [x] Preserve bilingual catalogue language and inquiry-only availability actions
- [x] Add regression coverage, verify desktop and mobile layouts, and publish the update

## Sprint: Mobile Image Placement Audit
- [x] Review public homepage, media, programme, admissions, and merchandise pages at phone width for cropped or misaligned images
- [x] Correct affected image containers while preserving full product and people framing
- [x] Add regression coverage, verify the corrected mobile layouts, and publish the update

## Sprint: Mobile Community Slideshow Swipe Support
- [x] Add horizontal touch-swipe navigation for community photos on phone-sized screens
- [x] Preserve visible controls, automatic rotation, pause behavior, and keyboard accessibility
- [x] Add regression coverage, verify the mobile interaction, and publish the update

## Sprint: Homepage Merchandise Preview
- [x] Select a natural homepage placement for a compact LIOTA × UOIA merchandise module
- [x] Add a responsive slider previewing three supplied products with a link to the full `/merch` catalogue
- [x] Add regression coverage, verify desktop and mobile layouts, and publish the homepage update

## Sprint: Homepage Merchandise Slider Interactions
- [x] Auto-advance the merchandise slider every five seconds and pause it when a visitor hovers or focuses within the slider
- [x] Add an accessible Quick View dialog for each featured product without navigating away from the homepage
- [x] Add regression coverage, verify interaction behavior, and publish the update

## Sprint: Program-to-Results Homepage Hierarchy
- [x] Place the two-hour learning-results section immediately after the program-pathways section
- [x] Preserve the program cards, learning proof, bilingual behavior, and responsive styling during the reorder
- [x] Add regression coverage, verify the revised hierarchy, and publish the update

## Sprint: Micro-Academy Pathways and Destinations
- [x] Add a bilingual parent-facing section explaining micro-academy study, sport, camp, and graduation pathways
- [x] Distinguish current learning locations in Mérida, Dallas, and Denver from Vienna as a student travel and camp destination
- [x] Present homeschool, worldschool, middle school, high school, seasonal camps, sports camps, international camps, and academy options without overstating outcomes
- [x] Add regression coverage, verify desktop and mobile placement, and publish the update

## Sprint: Instagram and TikTok Content Visibility
- [x] Review the current Instagram and TikTok presentation and retain only authentic UOIA social-media content
- [x] Replace empty profile-link panels with responsive on-page visual highlights that direct families to the official Instagram and TikTok profiles
- [x] Add regression coverage, verify the social layout on desktop and mobile, and save the update

## Sprint: Social Highlight Interaction Refinements
- [x] Add smooth, reduced-motion-safe hover feedback to Instagram and TikTok highlight cards
- [x] Add a clear “View more” action for each platform that opens its official profile
- [x] Extend regression coverage, verify the interaction polish, and publish the update

## Sprint: Homepage Visual-and-Data Rhythm
- [x] Reorder the homepage so its strongest authentic image sections alternate with verified learning-proof/data sections
- [x] Place the two-hour academic results section before the UOIA Seeker mascot feature
- [x] Preserve admissions calls to action, bilingual behavior, official social links, and all existing homepage content
- [x] Verify the reorganized desktop and mobile content hierarchy, add regression coverage, and save the update

## Sprint: First-Week Individualized Learning Proof
- [x] Present the supplied first-week reading-performance aggregates as a clear, powerful individualized-learning proof section
- [x] Exclude student names, roster rows, and individual performance details from the public site
- [x] Add bilingual context describing knowledge points, completed quizzes, reading-level indicators, and next-step learning planning
- [x] Add regression coverage, verify desktop and mobile presentation, and publish the update

## Sprint: Supplied Campus and Student Image Storytelling
- [x] Upload the supplied authentic school, student, faculty-visit, and sports images to managed project storage
- [x] Add suitable images to community, micro-academy international-learning, and sports storytelling without using roster or performance screenshots
- [x] Preserve full image framing, readable overlaid text, and responsive mobile presentation
- [x] Add regression coverage, verify desktop and mobile image placement, and publish the update

## Sprint: Universal Arcade Student Sharing Assessment
- [ ] Review the supplied Universal Arcade site and identify its current student-play and project-sharing capabilities
- [ ] Define a privacy-first UOIA integration path for student work uploads, moderated sharing, and collaborative play
- [ ] Identify authentication, consent, moderation, storage, and teacher-approval requirements before enabling student-to-student sharing
- [ ] Present the recommended integration scope and required access before implementation

## Sprint: Polyglot Translation Completion
- [x] Localize the remaining Polyglot hero metric labels and partnership-card sublabels
- [x] Audit every remaining visible Polyglot string in Spanish mode and add regression coverage for a complete bilingual page

## Sprint: Beca Pioneros en IA Meta Lead Magnet
- [x] Recreate the supplied Spanish Beca Pioneros en IA campaign as a distinct, conversion-focused `/beca-pioneros-ia` route
- [x] Route consented two-step submissions into the existing admissions CRM with Beca Pioneros campaign context
- [x] Preserve UTM source, medium, and campaign data for Meta reporting; track completed applications with the installed Meta Pixel
- [x] Suppress unrelated newsletter, chat, and translation overlays on the campaign route; verify desktop and mobile layouts
- [x] Add validation and honeypot coverage, apply CRM attribution migration, verify 103/103 tests, TypeScript, production build, checkpoint, and public URLs
- [x] Place the supplied scholarship VSL in the hero as muted autoplay video; highlight Violeta’s supplied winner image with her linked YouTube story, and add supplied authentic campus images as credibility proof
- [x] Add a prominent scroll-to-application “Solicitar la beca ahora” button directly below the VSL
- [x] Adapt the supplied admissions conversion framework with a 12-space urgency bar, individual-evaluation positioning, parent challenge capture, a program comparison, Dallas/Denver pathway context, and a transparent three-step admissions process; omit unsupported rankings, performance guarantees, and refund claims
- [x] Add optional “¿Quién te recomendó esta convocatoria?” referral capture, support `?ref=` campaign links, and surface the saved source in the private admissions CRM
- [x] Add post-application lead-specific referral-link copy action and a visible “Referido aplicado” success state when the Beca 2026 form is prefilled from `?ref=`
- [x] Create a dedicated, private Universal One parent-contact list, import the ten supplied email contacts with associated student and supplied phone context, and make them selectable in the Parent Email workspace
- [x] Move Violeta’s verified previous-winner YouTube story directly below the hero credibility strip so families see the evidence before the full application form
- [x] Add a prominent Verified Winner badge and restrained lime verification glow to Violeta’s original winner-story player without replacing its YouTube source
- [x] Publish a bilingual public Privacy Policy at `/privacy`, link it in the shared footer, and document the family data, Meta measurement, child-privacy, communication, security, and request practices needed for Meta lead forms
- [x] Add bilingual Grand Slam Giveaway terms to `/privacy#giveaway-terms`, defining one principal scholarship winner, the eligible runner-up offer, the strict 72-hour expiration, organizer, and Meta platform disclaimer

## Sprint: Admissions Form Stability
- [x] Prevent the public `/apply` and `/admissions` enrollment flows from crashing when Google Translate or another browser translator moves React text nodes
- [x] Keep native English/Spanish switching available on enrollment forms without invoking the external page translator
- [x] Replace the parent-facing technical stack trace with a safe bilingual recovery message, add regression coverage, and verify desktop/mobile signup presentation

## Sprint: Gap Year Study-Travel Image Refresh
- [x] Curate supplied U.S. study-travel, athletics, and community photos for privacy-aware public use without exposing student names, rosters, or individual performance data
- [x] Optimize selected images outside the project tree, upload them through managed webdev storage, and reference only `/manus-storage` paths in code
- [x] Expand the `/gap-year` student-life gallery with the curated travel images, bilingual captions, accessible alt text, lazy loading, and the existing lightbox experience
- [x] Add a concise Study & Travel Experiences visual panel to the homepage Micro-Academy Pathways section with selected images and a link to `/gap-year`
- [x] Add regression coverage, verify desktop/mobile layouts, run the full test suite, TypeScript, production build, and save the update

## Sprint: Gap Year Destination Skylines
- [x] Create clean, text-free skyline background assets for Dallas, Denver, and Mérida rather than use watermarked stock previews
- [x] Optimize the generated assets outside the project tree and upload all three through managed webdev storage
- [x] Replace the Gap Year destination-card backgrounds with the Dallas, Denver, and Mérida skyline images and tune each image focal position for label legibility
- [x] Add regression coverage, verify desktop/mobile rendering and in-browser card backgrounds, run the full test suite, TypeScript, and production build, then save the update

## Sprint: Premium Homepage Study-Travel Placement
- [x] Extract the Study & Travel Experiences feature from the lower Micro-Academy Pathways section so it is not duplicated
- [x] Position the full travel feature immediately below the homepage hero and before video testimonials and all subsequent browse modules
- [x] Preserve bilingual copy, the Gap Year CTA, supplied managed-storage imagery, responsive layout, and eligibility/availability note
- [x] Add placement regression coverage, verify desktop/mobile hierarchy, run complete validation, and save the update

## Sprint: Bilingual Parent Meeting Media Kit
- [x] Create print-ready English and Spanish A4 parent media kits for academy meetings
- [x] Present UOIA’s focused academic core, daily language practice, S.T.E.A.M. studio learning, family partnership, and international pathways
- [x] Include aggregate-only first-week learning evidence with explicit student-privacy safeguards
- [x] Include meeting prompts, admissions contact information, and a QR code for scheduling a visit
- [x] Verify both six-page PDFs for text, images, fonts, parseability, and visual print layout

## Sprint: Admissions Onboarding, Resources, and Spanish Form Reliability
- [x] Move Schedule a Visit to the first position in the Admissions menu and add a public `/new-family` onboarding guide
- [x] Add the English and Spanish parent media kits plus the Spanish academy presentation as managed-storage downloads on the application, scholarship, visit, and new-family experiences
- [x] Add a concise visual slideshow and a pre-visit resource prompt to the Schedule a Visit page
- [x] Send the family resource email in the selected language after regular admissions, visit, and Beca Pioneros inquiries; record success or failure in the private email log without blocking the lead record
- [x] Extend native language handling and external translation DOM safeguards to visit scheduling and strengthen compatibility for remove, insert, and replace DOM operations
- [x] Verify download URLs, desktop layouts, 150/150 tests, TypeScript, production build, and diff hygiene

## Sprint: Media Kit Preview Slideshow
- [x] Replace the Schedule a Visit photo carousel with page previews from the English and Spanish parent media kits
- [x] Upload and use the supplied light-background Spanish academy presentation as both the current presentation download and the lead slideshow preview
- [x] Add direct PDF actions to each preview slide and verify all six presentation and preview resources resolve from managed storage
- [x] Add regression coverage, verify the visit-page preview visually, run TypeScript and production build validation

## Sprint: Study-Abroad Athlete Continuity Proof
- [x] Add a bilingual Gap Year section showing the athlete cohort's 8,260 recorded learning minutes and 57 skills mastered while abroad
- [x] Use aggregate-only evidence with an explicit public-privacy statement; omit all student names, individual hours, grades, and identifiable outcomes
- [x] Pair the proof with existing consented study-travel athletics imagery and explain the academic-support model without guaranteeing outcomes

## Sprint: Universal One Logo Origin
- [x] Add a bilingual homepage section that explains the Universal One naming inspiration from Walter Russell's 1926 book *The Universal One*
- [x] Display the supplied visual explanation of the crest and its symbolic learning-day rhythm
- [x] State clearly that this is identity inspiration only, not an affiliation with Walter Russell or related organizations
- [x] Add regression coverage, verify desktop layouts and managed asset availability, then run the full test suite, TypeScript, production build, and diff hygiene

## Sprint: Cohort Performance Graphic and Full-Face Framing
- [x] Replace the public individual-performance flyer with a privacy-safe, visually comparable aggregate cohort-results graphic: 8,260 learning minutes and 57 skills mastered
- [x] Exclude all names, individual metrics, dates, avatars, faces, grades, and per-student achievement cards from the published results graphic
- [x] Use full-image containment in the community slideshow, study-travel cards, athlete proof image, and Gap Year travel gallery/lightbox so people are not cropped out of frame
- [x] Verify the cohort graphic in both desktop and mobile Gap Year layouts and update regression coverage

## Sprint: Beca 2026 Meta Campaign Pixel
- [x] Add supplied Meta Pixel `1717948249906917` exclusively to `/beca2026` and its existing campaign alias
- [x] Initialize the campaign pixel through Meta's standard `fbevents.js` library and use `trackSingle` PageView so it does not receive visits after a family leaves the campaign page
- [x] Send the `Lead` event to the campaign pixel only after a successful Beca Pioneros submission; retain the existing general public-site pixel separately
- [x] Add regression coverage and verify the campaign page queues both pixel initializations and the campaign PageView without exposing form data

## Sprint: Beca 2026 Success Stories and WhatsApp Inquiries
- [x] Add a conversion-focused success-story section with Violeta’s verified winner video and the academy’s official public recommendation and story sources
- [x] Avoid invented family quotes, ratings, or claims; label the section as verifiable stories and link to original public sources
- [x] Add a campaign-only floating WhatsApp action using the published Admissions line, a prefilled scholarship inquiry, and a campaign `Contact` tracking event without sending personal data to Meta
- [ ] Verify desktop and mobile placement, link behavior, tracking event behavior, complete regression checks, and save a checkpoint

## Sprint: Transferred Beca Parent Guide and Follow-up Path
- [x] Review the supplied transfer archive and manually merge its compatible frontend content into the newer `/beca2026` implementation rather than overwriting current campaign, referral, pixel, or inquiry work
- [x] Upload the supplied 16-page Spanish Parent Guide and preview cover to managed storage
- [x] Add the guide-download action directly beneath the hero VSL and a dedicated parent-guide feature section
- [x] Replace the prior lower process copy with three visual participation steps and a clearly conditional runner-up Saturday-program invitation, subject to eligibility and availability
- [x] Verify transferred guide downloads, desktop/mobile layouts, campaign tracking, full regression suite, and save a checkpoint

## Sprint: Staff Dashboard Readability
- [x] Replace the protected staff dashboard’s low-contrast dark treatment with a scoped light, high-contrast workspace while leaving the public academy design unchanged
- [x] Lighten dashboard cards, CRM records, parent email composer, inputs, tables, statuses, and Rich Text Editor surfaces; retain clear color treatment for important actions and statuses
- [x] Lighten staff sign-in, protected loading, confirmation dialogs, and notification modals so the full administration journey is readable
- [x] Add scoped-theme regression tests; validate desktop and mobile staff sign-in, 163/163 tests, TypeScript, production build, and diff hygiene

## Sprint: Staff Parent Email Attachments
- [x] Add staff-session-protected upload support for PDF, Office, JPG, and PNG email attachments using managed storage only
- [x] Allow attachments in both individual application replies and selected-parent bulk emails, with final review before send
- [x] Enforce a maximum of three files, 10 MB per file, and 25 MB combined; re-fetch attachments server-side before delivery and retain only metadata in the email log
- [x] Add the attachment metadata database migration and targeted security/regression coverage
- [x] Verify the staff upload endpoint rejects unauthenticated requests, validate individual and bulk attachment UI paths through regression coverage, run the full suite, and save a checkpoint

## Sprint: Homepage Academic Evidence Priority
- [x] Re-rank the homepage so annual academic evidence and the current monthly evidence board follow the hero before travel, media, programs, merchandise, or lifestyle content
- [x] Strengthen the annual 2025–2026 aggregate academic evidence section around the focused two-hour model, recorded practice, accuracy, minutes, lessons, and language signals
- [x] Replace the small first-week proof with a more prominent September evidence board that explains what families can review and reserves a verified-only monthly reporting cadence
- [x] Keep student data aggregate-only: no names, rosters, grades, or individual outcomes are displayed publicly
- [x] Verify desktop/mobile hierarchy, full regression suite, and save a checkpoint

## Sprint: Daily Model and Program Pathway Priority
- [x] Move the “Day in the Life” morning rhythm directly after the annual and September academic evidence blocks
- [x] Move the six-program pathway grid directly after the daily rhythm so families can immediately connect the academic model to their available options
- [x] Keep study travel, media, merchandise, campus lifestyle, and other supporting stories after the core academic decision area
- [x] Verify desktop/mobile hierarchy, full regression suite, and save a checkpoint

## Sprint: Homepage Parent Recommendations
- [x] Curate the five supplied recorded public recommendations from families, an educator, and community members
- [x] Add a bilingual homepage recommendation carousel after the academic model and program cards, before study-travel content
- [x] Preserve each recommendation's original wording, use minimal name attribution, and link to the source Facebook recommendations page
- [x] Add accessible previous, next, pause/play, keyboard-focus pause, and dot navigation controls
- [x] Verify desktop and mobile presentation, run the full regression suite, and save a checkpoint

## Sprint: September 2026 Academy Data Publication
- [x] Review the supplied September English and Spanish family reports and separate public aggregate evidence from private learner-level records
- [x] Create polished three-page public aggregate September evidence briefs in English and Spanish; preserve only reviewed academy-level figures and reporting cautions
- [x] Keep names, aliases, roster rows, individual histories, individual scores, and identifying data out of the public PDFs and public Academy Data hub
- [x] Upload both public briefs to managed storage; add a bilingual `/academy-data` reporting hub with September downloads and October/November verification states
- [x] Add the September report to the reusable Parent Resources / Media Kit area, the public navigation, the home evidence section, and automated family-resource emails sent after admissions, visit, and scholarship inquiries
- [x] Verify the bilingual PDFs, managed-storage downloads, desktop/mobile hub layout, privacy safeguards, TypeScript, build, and 173 regression tests

## Sprint: September 2026 Visual Evidence Gallery
- [x] Review the five supplied September graphics for public privacy and monthly-report context
- [x] Publish four privacy-safe graphics in the bilingual Academy Data hub: Khan Academy course map, Prodigy Math group practice, ReadTheory group pathways, and language/digital citizenship/financial literacy overview
- [x] Exclude the supplied individual-profile graphic from public publication because it contains learner-level progress information
- [x] Add clear source/context copy, privacy safeguards, full-image framing, direct graphic viewing, and a no-endorsement notice for named learning platforms
- [x] Verify desktop/mobile layouts, all four managed-storage image links, TypeScript, production build, and 174 regression tests

## Sprint: Worldschool Yucatán Eco-Community
- [x] Review the supplied Worldschool site and preserve its in-development status and separate Hub inquiry/admissions process
- [x] Add a bilingual homepage eco-community promotion after family recommendations and before study travel, with overview and direct website links
- [x] Create the public `/worldschool` overview with nature, culture, S.T.E.A.M., parent-guide resources, and the full-frame managed-storage garden poster
- [x] Add Worldschool Yucatán first under Student Life for desktop/mobile navigation, plus a footer link; preserve the brand name and native bilingual copy
- [x] Verify desktop/mobile layouts, working homepage navigation, loaded artwork and safe external links; pass 52 test files / 184 tests, TypeScript, production build, and diff hygiene

## Sprint: UNI1 Stars FC Student-Athlete Learning
- [x] Review the supplied public UNI1 Stars FC site and accurately describe its youth football lessons, interactive training games, tactics, and fair-play learning
- [x] Add a prominent bilingual feature immediately after the Athletics hero with managed-storage artwork and a direct external action
- [x] Add a contextual homepage action inside the sports pathway and a direct Student Life menu entry for desktop/mobile
- [x] Keep the existing student portal unchanged and omit private profiles, learner metrics, copied sample-player data, and recruitment guarantees from the new feature
- [x] Verify live destination links, loaded artwork, bilingual copy, and mobile layout; pass 53 test files / 192 tests, TypeScript, production build, and diff hygiene

## Sprint: UNI Forex Student Course and November Instagram Refresh
- [x] Verify the owner-supplied course and risk disclosure; add native bilingual teacher-guided financial-literacy course cards to homepage electives and AI Academy, plus a secure Programs menu link; keep the main student portal unchanged
- [x] Preserve the verified four-level, sixteen-lesson, four-knowledge-check course facts and educational-only risk context without income, brokerage, or all-age eligibility claims
- [x] Review the academy's recent public Instagram graphics and select three for art, English, and community learning; original-resolution images copied into durable managed storage with editorial selection rather than unverified reach ranking
- [x] Swap three older homepage slideshow images and three Instagram-highlight images, preserve full content and faces, link original posts, and distinguish selected graphics from an automatically updating feed or academic evidence
- [x] Add bilingual course and image regression coverage; confirm managed assets and live external links; validate the full test suite, TypeScript, production build, and diff hygiene

## Sprint: Student Resource Dashboard
- [x] Create a public, privacy-safe bilingual student launchpad at /student-dashboard and /student/dashboard with responsive sidebar/mobile shortcuts, searchable resource cards, category filters, accessible result counts, and empty/reset states
- [x] Consolidate UNI Forex, UNI1 Stars FC, and Worldschool Yucatán using approved destinations; preserve financial-risk guidance and distinguish the proposed eco-community from graded courses
- [x] Preserve the existing Student Portal and each destination's own login/progress; do not imply SSO, synchronized grades, or course completion
- [x] Add shared desktop/mobile Student Life menu access, a homepage hero-area dashboard entry, and a footer link; keep marketing popups and translator DOM rewriting out of the resource workspace
- [x] Verify bilingual rendering, category/search/reset behavior, safe external actions, responsive desktop/mobile layouts, and explicit new-file Tailwind scanning; pass 57 test files / 210 tests, TypeScript, production build, and diff hygiene

## Sprint: Enrollment Document Preparation
- [x] Read the supplied enrollment-requirements table in ordered overlapping crops and preserve all fourteen rows, five school-level categories, copy designations, and conditional applicability
- [x] Add a native bilingual light-background checklist with a school-level display filter to student enrollment before the form, application confirmation, and New Family Guide; keep it collapsed initially so the form stays approachable
- [x] Preserve vaccination, previous-school, preparatory transfer, UADY-only English/computing, and external psychology-support conditions; confirm availability/equivalent records with Admissions instead of implying all requirements apply to every program
- [x] Keep initial inquiries document-free: no new upload controls, sensitive-record collection, validation gates, checklist persistence, or admissions mutation changes; provide secure-delivery guidance and Admissions help
- [x] Verify live school-level filtering, consistent native English/Spanish copy, responsive mobile/desktop layouts, high contrast, and existing form protections; 59 test files / 224 tests, TypeScript, production build, and diff hygiene pass

## Sprint: Required Full-Enrollment Upload & Admissions Review
- [x] Add a separate native bilingual Complete Enrollment page, linked from Admissions, the signup preparation section/New Family Guide, and the saved-inquiry confirmation with Lead ID prefill
- [x] Verify the inquiry email using expiring one-time codes before any file access; scoped HttpOnly session, live application/account checks, request-origin protection, bounded rate limits and no codes in general email history
- [x] Require explicit school-level/conditional answers, then one PDF/JPEG/PNG upload per applicable source requirement; validate actual content type, size, category, duplicates and server-written metadata; show progress and missing files
- [x] Block final submission on both client and server until every applicable document is present and stored-file integrity is verified; require parent accuracy/review confirmations, serialize packet changes, and preserve saved progress across re-verification
- [x] Encrypt files before managed storage, persist metadata only, restrict decrypted downloads to the verified family or live authorized admin/Admissions users, and exclude marketing pixels/popups/public assistant from the upload page
- [x] Show private draft/submitted/changes-requested/verified file review inside the staff applicant detail view; allow document corrections/resubmission without changing school acceptance/enrollment automatically; align admin/Admissions CRM read permissions while preserving administrator-only mutations
- [x] Apply the additive three-table migration, update bilingual privacy disclosures, validate anonymous upload/download rejection and HTTPS origin checks, verify browser-only synthetic completeness gates with no real record/upload/submission, and run responsive/TypeScript/production/regression checks

## Sprint: Skateboard Academy × NIIK Skate — November 12, 2026
- [x] Added native bilingual /skateboard-academy, Programs navigation, homepage program card and prominent community feature, Athletics feature, and footer link. Preserve the academic evidence/model order.
- [x] Distinguish Friday/Saturday public classes in Conkal/Mérida from twice-weekly in-school training; welcome beginners and developing riders; qualify March 2027 national competition preparation as a goal rather than confirmed entry or guaranteed results. No invented fees, hours, age limits or supplied equipment.
- [x] Include all three unique supplied original class videos in an accessible responsive selector: tZjhqJp0oDY, xNuvW1UCpXc, LHIqbhsuDtE, with no-cookie players and original-video fallback links. Verified all three selections in the browser.
- [x] Add four optimized managed-storage illustrative placeholders: half-pipe, mini-ramp, cone-control and low rail. Disclose that they are AI-generated, not actual students or facilities, preserve full framing, and centralize URLs in client/src/lib/skateboardAcademy.ts for later approved real-photo replacements.
- [x] Prefill skate schedule/fee/gear questions in Contact, tag existing saved inquiries as skateboard_academy, and keep inquiry confirmation separate from full-time enrollment. Distinguish office hours from scheduled public skate sessions in the footer.
- [x] Check desktop/mobile layouts, source-linked media, all image loading, and bilingual content/placement regressions. Full suite passes 67 files / 323 tests; final three-video suite passes 25/25 tests; TypeScript, production build and diff hygiene pass.

## Sprint: Authentic Skateboard Class Photos — November 12, 2026
- [x] Reviewed all 64 photos in the supplied ZIP and selected 16 varied original photos: smiles, coach support, group practice, ramp action and shared breaks. Removed metadata, kept full frames without AI alteration or upscaling, and uploaded optimized WebP copies to managed storage.
- [x] Replaced all skateboard page/homepage/Athletics illustrative placements and wording with authentic photography. Added a smile-led hero, photo-first mobile order, three early class moments, and a prominent real-community gallery before the original video section.
- [x] Added responsive natural-ratio masonry, first-nine preview with View more/View less, bilingual captions and alt text, full-size dialog, next/previous controls, arrow keys, Escape and focus return. No student names, individual academic data, fabricated quotes or achievement guarantees.
- [x] Verified expansion to all 16 photos, image loading, dialog navigation, close/focus behavior, desktop/mobile rendering and removal of old AI media references. Full suite: 68 files / 333 tests; TypeScript, production build and diff hygiene pass. Keep all three original YouTube clips and existing signup flow intact.

## Sprint: Included Academy EdTech Access — December 3, 2026
- [x] Defer live Stripe activation at the owner's request; keep the existing payment configuration unchanged in test mode. Future activation must use Settings → Payment and verify live account/webhook readiness.
- [x] Save the five owner-supplied school access codes in server-only managed configuration, never public source, browser storage, URLs, analytics, or documentation.
- [x] Add bilingual /student-software school-code entry with server-verified, 8-hour scoped HttpOnly sessions and protected launches for Typebridge, StarNet Quest and Amoxcalli.
- [x] Add conspicuous no-purchase school access on the homepage, Student Dashboard, resource cards and licensing page; retain separate paid homeschool license offers.
- [x] Issue exact-audience, 90-second signed launch proofs in URL fragments and expose only the public verification key. School exemption is not student identity, staff/admin access, enrollment, or permission to view learner records.
- [x] Send the app-side handoff integration to each existing owner source task (Typebridge w6iZrPCTNYtpuazpIYvbyV; StarNet Quest qDoYpp6esXRp6s1AAEyldb; Amoxcalli qu67ZKxwnqkHOvLcnS99Sa). Delivered does not imply completed or published.
- [x] Verify all three published destinations with fresh actual live Academy button launches: Typebridge status included:true, StarNet Quest status active:true, and Amoxcalli status active:true after its strict access-claim fix. All strip the ticket fragment and retain individual student sign-in; no accounts, private progress or payment records created. Verified 09:07–09:11 UTC December 3.
- [x] Verify Academy hotfix 3e96ff53 is published on universaloneacademy.com: all five real codes, persistent cookie status, all fifteen scoped launch signatures, invalid/hostile-origin rejection and lock pass on production. Keep destination handoff verification separate.

## Hotfix: Production School-Code Rejection — December 3, 2026
- [x] Reproduce all five real codes failing production HTTP 403 before verification while the same five succeed in Preview; isolate the same-origin reverse-proxy mismatch rather than changing the passwords.
- [x] Accept only exact canonical HTTPS Academy published origins through managed ingress; preserve same-host HTTPS Preview and loopback-only local checks. Reject missing/hostile origins and do not trust arbitrary forwarded-host/protocol headers for origin authorization.
- [x] Keep school cookie Secure on published HTTPS origins even when the upstream request protocol is internal HTTP; retain HttpOnly, SameSite Strict, /api and matching clear-cookie options.
- [x] Distinguish invalid codes, security/connection failure, unavailable configuration and throttling in English/Spanish without echoing secrets.
- [x] Add production-proxy and error-message regressions; independently review the security change. Real local endpoint validates five managed codes, persistent cookie status, all fifteen tool tickets, invalid-code rejection, hostile-origin rejection and lock. Full suite: 78 files / 583 tests passed, one explicitly opt-in endpoint test skipped in the full run and separately passed; TypeScript/build/diff checks pass. Browser Preview invalid/valid unlock and mobile layout verified.
- [x] Verify real Amoxcalli launch removes the fragment but currently rejects the fresh signed pass. Confirm Preview/production JWK and codesVersion match and send the failing real handoff to its existing source task; do not claim destination integration complete.
- [x] Verify hotfix 3e96ff53 is published: all five real codes pass full endpoint tests on the main and exact managed Academy domains at 09:05–09:06 UTC, including Secure cookies, persistent status, fifteen signed launches, invalid/hostile rejection and lock. www returns HTTP 301 to the canonical non-www path; do not follow redirects with credentials in the test harness. Actual live browser unlock and Typebridge included:true handoff also verified.

## Addition: Numera Math Quests — December 3, 2026
- [x] Inspect the exact owner-supplied Numera /quests route publicly; use verified Math Quests / Cities of Wisdom and Coach Corner copy, without copying demo student data or inventing results.
- [x] Add a prominent native English/Spanish Numera card above the homeschool license options on /learning-software. Preserve the school-code banner first and name its three supported tools explicitly. Use the exact supplied Quests destination with a new-tab noopener/noreferrer link and individual teacher-provided sign-in guidance.
- [x] Collect the official Numera SVG mark from its own browser-served source and upload a durable Academy managed-storage copy; verify the actual logo loads. Do not hotlink the directly blocked source asset.
- [x] Keep Numera separate from the existing three-tool paid bundle and school-code launch API; no Numera prices, checkout product, payment exemption or SSO behavior was authorized or invented.
- [x] Add three bilingual/exact-link/unchanged-catalog tests. Focused 15/15, full suite 79 files / 586 tests passed with one separately-tested opt-in endpoint skipped; TypeScript, production build and diff hygiene pass. Desktop Spanish layout, English mobile layout and loaded logo/exact button destination checked.
- [x] Complete real published Academy handoffs into Typebridge, StarNet Quest and corrected Amoxcalli. Their server status reports included:true or active:true; tickets erased from address bars, no payment prompt, individual student sign-in retained, no test student records or private progress changed.
- [ ] Publish this Numera-only page addition after checkpointing and verify the new card on production. The earlier school-code hotfix is already live and separately verified.

## Addition: Unified learning directory + Student Council voting — December 3, 2026
- [x] Add the exact owner-supplied ballot root to shared desktop/mobile Student Life navigation and a prominent native English/Spanish Student Dashboard banner. Keep voting separate from the learning resource catalog, school-code gateway and licensing enums.
- [x] Inspect the ballot’s public instructions only. Direct students to use their adviser-issued student ID/private voting code on the destination; do not copy candidates, totals or election dates/status into the Academy site, sign in, manage elections or cast votes.
- [x] Apply the latest layout request: put Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex and UNI1 Stars FC on /learning-software in one six-card, shared-style, section-aligned responsive directory. Numera is a normal fourth card, not a featured top banner. This supersedes the earlier separate Numera feature layout.
- [x] Reuse existing approved official logos and verified bilingual resource copy; retain Forex risk disclosure, separate-site access/progress guidance and the unchanged six-resource Student Dashboard filters. Preserve existing homepage/course links for continuity.
- [x] Keep paid household licenses and included school-code access scoped to Typebridge, StarNet Quest and Amoxcalli. Do not invent Numera/Forex/Stars prices, bundle inclusion, SSO or school-code support; Stripe settings and server access logic unchanged.
- [x] Focused regressions: 6 files / 41 tests pass. Full suite: 80 files / 601 tests pass, one opt-in endpoint file/test skipped; TypeScript, production build and diff hygiene pass.
- [x] Actual desktop English (1440px) and mobile Spanish (390px) browser checks pass: all six exact safe external links, loaded logos, aligned same-row card heights/buttons, no horizontal overflow, seven initially collapsed license panels, visible voting menu entry and separate dashboard banner. No votes, accounts, student progress or payments submitted.
- [ ] Publish this combined checkpoint and verify the six-card directory and voting links on production. Preview validation is not a publication claim; the previous school-code fix is already live.

## Upgrade: Native professional English / Mexican Spanish — December 5, 2026
- [x] Remove the site-provided Google Translate bridge, toolbar/fade styles and translation requests. Use native React English/Mexican Spanish display copy with an accessible full-name English / Español selector in shared desktop/mobile navigation and the standalone application-tracking portal.
- [x] Switch instantly without page reload or form remount; safely initialize from stored preference or browser language, preserve preference across routes/reloads, and expire only obsolete googtrans cookies without touching authentication or unrelated preferences.
- [x] Localize the complete public navigation dictionary and fixed copy in Home, About, Athletics, AI Academy, S.T.E.A.M. curriculum, Polyglot/LIOTA, Media, Merchandise, application tracking, learning-track selection, coach training, careers, blog interface, payment/cancellation/404 screens, Footer, newsletter, public guide and video controls. Retain pages already implemented with native bilingual copy.
- [x] Add reviewed exact-known-static copy for admissions, tour and contact forms and public payment next steps. Add native display-only mappings for current Mérida, Denver and online public program names/descriptions. Preserve DB/API program IDs, prices, currency units, destinations, original quotes, names and brands.
- [x] Keep family-entered text, email addresses, file names, private learner/staff records, authored CMS articles and unknown/custom program copy verbatim. No runtime machine translator, model call or translation-service transmission; private/admin and enrollment access boundaries remain unchanged.
- [x] Preserve family form entries when switching in either direction; retain all field IDs/option values and mutation payloads. Real browser checked 12 public routes and admissions/tour/contact fields using synthetic values only; no applications, documents, ballots, messages or payments submitted.
- [x] Validate native navigation, six-tool directory and exact Student Council voting destination at 320, 390, 768, 1024 and 1440px. Correct narrow-phone footer/contact email wrapping and constrain the directory currency selector. Preserve the aligned six-card directory, three-tool licensing/access scope and unchanged Stripe configuration.
- [x] Make optional public chat/newsletter preferences and existing runtime auth cache writes tolerate blocked storage without changing server authorization. Keep native language choice usable without persistence. The external preview analytics script emits its own blocked-storage warning; it is separate from app/translation behavior.
- [x] Final post-fix validation: 99 test files / 754 tests pass, one opt-in file/test skipped; TypeScript, production build and diff hygiene pass. Final browser checks verify blocked-storage language switching in both directions, safe chat dismissal, fully native public program cards and no translation-service requests/app page errors. Visually inspect settled Spanish mobile menu and admissions screenshots; no real submissions or uploads.
- [ ] Publish this native-language checkpoint and verify production separately. The earlier deployment notification does not establish publication of these new edits. Keep Gap Year withdrawn and current locations Mérida/Denver; no DNS, hosting, account permissions or live-payment changes.

## Current-family parent stories — December 2026
- [x] Sequentially transcribe four complete owner-supplied Spanish interviews and verify correct first-name/poster pairings: Mafer, Eduardo, Ale and Andrea (speaker Andrea despite original filename Laura). Use authentic Spanish excerpts with separately labeled English translations; no invented testimonials or outcome/recognition guarantees.
- [x] Preserve originals and full duration/audio/captions; optimize videos to 720×1280 H.264/AAC faststart and posters to full-frame WebP with metadata stripped. Upload all eight assets to durable managed storage outside the repository.
- [x] Add native EN/Mexican Spanish homepage feature after program cards, before unchanged Facebook/community carousel; /parent-stories library and four individual pages; Admissions menu and footer links; four question-specific links above tour form and near Contact. Preserve all form payloads, native translator, current locations, withdrawn Gap Year, school access and Stripe configuration.
- [x] Native inline controls, no autoplay, preload none and uncropped frames. Three reviewed chapter jumps per interview, canonical whole-story and selected-moment links, copy/WhatsApp controls with accessible status and selectable fallback. Relative share wrapper fixes real 320px carousel page overflow; language switching preserves playback.
- [x] Public-only guide knowledge and native quick questions, deterministic testimonial replies, relevant topic links, no duplicates and privacy denial before routing. Preserve the existing model/settings for unrelated questions. Recognize natural English/Spanish question phrases. Use absolute canonical URLs so Streamdown does not block relative links; normalize only the five known relative testimonial URLs, not arbitrary model links.
- [x] Escaped server Open Graph/Twitter previews for known social agents/routes only, original matching posters, canonical host independent of request Host/query, no-store and Vary User-Agent. Ordinary browsers and private/payment/unrelated routes are unchanged.
- [x] Actual browser: all four videos advance with enabled native audio, expected complete durations and dimensions; all twelve chapters and timestamp deep link seek; no autoplay/eager video request; copy/encoded WhatsApp and denied-clipboard fallback pass; language switches preserve playback. Desktop and 320/390/768px listing/detail pass with loaded full-frame posters, no page overflow and mobile swipe. Inspect website screenshots, not attached originals.
- [x] Actual desktop/mobile Admissions entry, homepage placement, footer and tour/contact links, graceful unknown-story fallback, accepted clickable EN/ES guide links with safe new-tab behavior. No app page errors. Isolate temporary preview-gateway unavailable responses and hidden-desktop-button harness readiness from application behavior.
- [x] Exact final canonical-link release passed: 100 files / 868 tests, one opt-in file/test skipped; TypeScript, production build and diff hygiene passed. Preserve all original privacy/recommendation checks, extend concrete localization fixtures and test known-only link normalization.
- [ ] Publish the new testimonial checkpoint, then verify canonical production pages/previews. Production still served the previous SPA without new testimonial metadata during this work. Public sharing URLs are ready but become live after publishing. No applications, private uploads/records, emails, ballots, payments, DNS/hosting or account changes were performed.


## Denver World School Hub homepage + email findings — December 2026
- [x] Replace the old three-photo generic StudyTravelFeature in its existing homepage position with Denver, Colorado study-abroad / World School Hub in the Mile High City native English/Mexican Spanish copy. Keep contact inquiry and qualified ages/dates/eligibility/activity availability, accurate Morrison/nearby Boulder geography and no implied CU/Red Rocks affiliation. No new dates, partnerships, admissions guarantees or pricing changes.
- [x] Include seven requested image subjects: real Red Rocks stair running and CU Buffs Folsom Field destination photos, plus five clearly disclosed AI-generated representative sports images for 8v8 American football, fútbol/soccer, volleyball, baseball and track. Originals preserved; full-frame optimized WebP copies in durable managed storage, local originals/manifest outside repository. Existing archived USA collection unchanged.
- [x] Add manual accessible seven-image selection, captions/source links outside photos, previous/next wrap, keyboard arrows, mobile swipe and full-size Dialog with Escape/focus return; no autoplay or cropped/zoomed subjects. Preserve native language switching and all existing forms, privacy, school-access/Stripe code and withdrawn Gap Year routing.
- [x] Live website browser validation at 1440/390/320px: all images loaded, EN/ES copy/control labels, selection/captions, dialog/navigation, swipe-versus-vertical gesture behavior, no page overflow or page errors, safe source links and Contact navigation; no forms submitted. Screenshots inspected from newly modified website only, not user attachments.
- [x] Final suite: 101 test files passed / 879 tests passed, one opt-in test/file skipped. TypeScript, production build and diff hygiene passed; scoped Denver tests and existing placement/archive/localization/takedown regressions pass.
- [x] Email inspection: Namecheap manages domain DNS; website Resend credential verifies sending enabled, receiving disabled. Existing MX points to nonexistent mail.universaloneacademy.com; root CNAME conflict and duplicate DMARC require website-safe repair. No working mailbox provider or Gmail forwarding established. No emails sent, mailbox created, connector edited or DNS/account changed.
- [x] Provide user immediate Namecheap/Resend read-only checklist. A private website inbox backed by Resend receiving is feasible but is not implemented or enabled. User Host Records/Mail Settings screenshot/values pending; exact incoming MX must come from their Resend account. No domain transfer required.
- [x] Separately verify four exact canonical published parent-story paths return matching original-poster crawler previews on universaloneacademy.com; previous testimonial sharing pages are live.
- [ ] Publish the newly saved Denver update and verify that section separately on production. Saved preview is not a claim that Denver edits are already live.

## School Inbox — December 6, 2026
- [x] Add native English/Mexican Spanish School Inbox to existing /admin with direct /admin?tab=inbox access and admin/admissions-only navigation; preserve Parent Email composer, recipients, templates, attachments and bulk history.
- [x] Read incoming admissions@ and Contact@ school email directly through authenticated Resend APIs, with exact case-insensitive recipient scope, pagination/current-page search, refresh, safe plain-text content and temporary scoped attachment downloads. Incoming retention follows Resend; no catchall exposure or indefinite local archive promised.
- [x] Link existing active applicant records by sender address without creating applications from mail.
- [x] Send reviewed replies from the addressed school mailbox with fixed server-derived recipient, safe thread headers, durable actor-bound idempotency, exact saved payload retries within23h, uncertainty handling and atomic once-only audit history. Existing parent sends keep Contact sender and now specify admissions Reply-To.
- [x] Apply reviewed additive school_email_replies metadata/history table and index; enlarge email_logs.body capacity without losing existing records for full Unicode replies.
- [x] Repair actual TiDB unsupported LOCK IN SHARE MODE in live staff checks using supported FOR UPDATE; preserve active/current role/email validation and revocation denial.
- [x] Controlled real school-only email and attachment receipt verified; Buba/Elizabeth active admin inbox access verified through real backend services; school reply accepted/delivered/received and same-key replay returns one provider ID/one durable record. No parent emails, applications, uploads or payments submitted.
- [x] Synthetic desktop/mobile390/320 and native Spanish UI checks, reviewed recipient dialog, safe rendering, attachment link and pending retry flows pass; unauthenticated actual inbox API denied403/private,no-store.
- [ ] Publish saved inbox update and verify the exact production /admin?tab=inbox UI. No Gmail forwarding or DNS changes were made by this integration.
- [x] Final full validation:105 test files/910 tests pass with one opt-in skipped; TypeScript, production build and git diff hygiene pass. Production publication remains separate from verified real provider mail delivery and local/backend integration tests.

## Homepage editorial gallery upgrade — 2026-12-06
- [x] Refresh homepage hero with image-first mobile layout, cream/emerald styling, clearer headline, and unchanged tour/AI Academy/Student Portal/Student Dashboard links.
- [x] Replace Community and University Tours photo renderers with one shared installed Embla engine; preserve all11 community images/graphics and13 Summit photographs, leading with authentic photos. Add thumbnail rail, looping touch drag, arrows/Home/End, full-image dialog, independent captions and safe source links.
- [x] Preserve complete foreground photos and graphics; ambient fill is decorative only. Native English/Mexican Spanish switching keeps selected images. Persistent manual pause, explicit focused Resume, hover/focus/drag/offscreen/tab guards, reduced motion/initial Save-Data handling, loaded-image gate and graceful failures verified.
- [x] Real browser tests pass at1440/768/390/320px: all24 photos loaded, mobile drag versus vertical scroll, pause/resume/hover/offscreen behavior, thumbnails/wrap/keyboard, source links, bilingual full-image view/focus restoration, no overflow and no desktop page errors. Newsletter dismissed only in isolated test preferences; no subscription or form submitted.
- [x] Full106-file/921-test suite passes with1 opt-in skipped; TypeScript, production build, final gallery tests and diff hygiene pass. No dependencies, database/migrations, admissions/email/accounts, payments, DNS or domain configuration changed. Denver gallery, parent stories, current locations and withdrawn Gap Year retained.
- [ ] Publish this new homepage checkpoint and verify exact production appearance separately.

## AI Academy redesign, software listing, and parent share kit — 2026-12-06
- [x] Redesign /ai-academy in the site's cream/emerald editorial style: asymmetric hero with real Conkal campus photos, compact section navigation, focus-method timeline (five 20-minute sessions plus four 5-minute breaks), three age pathways, UNI Forex integration, Stars Timeback, and a closing tour CTA.
- [x] List the six-tool software directory (Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex, UNI1 Stars FC) on the page and keep the exact three-tool included-access boundary for enrolled students. No LicensePlans or invented entitlements.
- [x] Add the science/botany section with the three owner-supplied Spanish planting guides (chickpea, milpa, chile) shown full-frame with a dialog lightbox, three classroom activities, a Cornell-sourced nitrogen note and a supervision/safety note.
- [x] Add the parent resource desk: bilingual PDF and PowerPoint downloads with an independent file-language selector, canonical share URL, direct intents for WhatsApp, email, Facebook, X, LinkedIn and Pinterest, honest creator-platform instructions for Instagram/YouTube/TikTok, native share and a clipboard fallback.
- [x] Produce both 9-slide parent decks (English and Spanish) with Red/White/Green palettes, present and export to PPTX and PDF, upload all four files to managed storage, and wire the real download paths into the page.
- [x] Fix a real download bug found in browser testing: the managed-storage 307 redirect dropped the anchor `download` hint, so the PDF replaced the page instead of saving. Downloads now fetch the bytes and save them, keep the visitor on the page, report honest status, and fall back to an explicit open.
- [x] Browser-verified at 1440/768/390/320 in EN and ES: hero, six-tool links, three-tool banner, botany images and dialog/Escape, all four downloads (correct filenames and byte counts, URL unchanged), file-language swap without changing page language, share intents, creator-platform panels, clipboard fallback, no horizontal overflow and no console/page errors.
- [x] Full108-file/972-test suite passes with1 opt-in skipped; TypeScript, production build and diff hygiene pass. No Stripe, admissions, email, account, DNS or domain changes.
- [ ] Publish this checkpoint and verify the exact production /ai-academy page and download URLs separately.

## Real software screenshots on the homepage and software directory — 2026-12-06
- [x] Capture authentic, non-fabricated screenshots of the three school-code tools: Typebridge public guest practice (cropped to the practice column with the keyboard and hand guide visible), Amoxcalli public sample reading "La casa de los vientos", and the real Dec 3 StarNet Quest lesson path.
- [x] Note the StarNet Quest change honestly: the tool is now login-only, so the existing dated capture is labelled as a preview with sign-in currently required. No login bypass, invented gameplay, pricing or entitlement claims.
- [x] Convert all three to lossless WebP, upload to managed storage outside the repository, and add a manifest (`client/src/lib/softwareScreenshots.ts`) with native English/Spanish alt text and factual captions.
- [x] Add `SoftwareScreenshotPreview`: a 6/5 thumbnail with a visible caption, a full-screen accessible dialog (Escape and focus restore) and the exact tool link, so the real product is shown above each logo on the homepage cards and in the directory headers.
- [x] Browser-verified at 1440/390/320 on `/`, `/ai-academy` and `/learning-software`: three screenshots per page, images loaded, dialogs open and close correctly with focus restored, no horizontal overflow and no page errors.
- [x] Correct a false-positive regression test that counted only the three hero photos as captions; it now expects six (three photos plus three software previews).
- [x] Full suite 109 files / 982 tests pass with one opt-in skipped; TypeScript, production build and diff hygiene pass. No Stripe, admissions, email, account, DNS or domain changes; current Mérida/Denver scope and the withdrawn Gap Year page are untouched.
- [ ] Publish this checkpoint and verify the exact production screenshots and dialogs separately.

## Full program presentation — every subject, one deck — 2026-12-06
- [x] Build "Universal One — Every Subject, One Program": 31 slides covering the daily 2-hour core plus every studio the user listed — mathematics, English, Spanish, literacy, writing, AI tools, robotics, game design, 3D printing, Minecraft English, ebook publishing, art, music, music production, capoeira, skateboarding, fútbol, physical education, meditation, yoga, cooking, chess, history, financial literacy and philosophy.
- [x] Give every subject its own page with a generated full-bleed documentary photograph, a short honest description and its skills line, in the cream/emerald editorial style with consistent margins and page numbers.
- [x] Close with the six-tool software directory (and the exact three-tool school-code boundary), the 2025–2026 full-year figures and the September 2026 snapshot, then a tour invitation.
- [x] Keep every statistic to the verified values in `AcademyData.tsx` and label the September window as a one-month snapshot that is not comparable to the full year. No invented outcomes, rankings or guarantees.
- [ ] If the owner wants the same subject story as website pages rather than slides only, mirror it on the site as a follow-up (the pending clarification on slide-only versus site pages is still open).

## Software screenshot dialog fix and live verification — 2026-12-06
- [x] Confirmed on the live domain that the new production bundle serves the three screenshots and their captions, all three managed WebP files return HTTP 200, and the full-screen dialog opens and closes with Escape at 1440px with no mobile overflow at 390px.
- [x] Fixed a real defect found only in the live dialog: the floating "Ask UOIA" launcher sat above the full-screen preview and covered the "Open Typebridge" link. The launcher is now hidden whenever any dialog is open, verified as visible before, hidden during, and restored after Escape.
- [x] Added a regression that fails if the launcher loses its hook or the dialog rule is removed.
- [x] Re-ran the full suite: 109 files / 982 tests pass with one opt-in skipped; TypeScript, production build and diff hygiene pass.

## Complete six-tool software screenshots — 2026-12-06
- [x] Capture the missing Numera, UNI Forex and UNI1 Stars FC interfaces: an unanswered Math Quests scientific-notation question in Numera's local demo; UNI Forex's public Currency Pairs and Quoting lesson; UNI1 Stars FC's complete guest Training Camp target-selection exercise. No login bypass, personal records or answers submitted.
- [x] Retain original PNGs outside the repository, convert all three to lossless WebP and upload to managed storage. Record source URLs, capture date and demo limitations in capture notes and the downloadable six-image package.
- [x] Extend the screenshot manifest and fullscreen destination lookup to the canonical six-entry directory, with native English/Mexican Spanish alt text and captions. Preserve the dated December 3 StarNet Quest preview and sign-in notice.
- [x] Show all six screenshot cards on the homepage, /ai-academy and /learning-software. Align the homepage cards with six-row subgrids; use existing logos/fallback icons. Keep license and school-code access explicitly limited to Typebridge, StarNet Quest and Amoxcalli; other resources manage access separately.
- [x] Browser-verify all six loaded/uncropped images and fullscreen dialogs on all three routes at 1440/en, 390/es, 320/en and 768/es: exact new-tool links, safe new tabs, native captions, Escape, focus return, no chat overlap, original chat state restored and no horizontal overflow or page errors.
- [x] Full validation passes: 109 test files / 983 tests, one opt-in skipped; TypeScript, production build and diff hygiene clean. No Stripe, admissions, email, account, DNS or domain changes; current Mérida/Denver scope and withdrawn Gap Year unchanged.
- [ ] Publish this saved update and verify production serves all six previews; local preview verification does not imply publication.

## World educational games / STEAM Arcade — 2026-12-06
- [x] Resolve owner-referenced task kzG6DQTZbzTsrr3G2MgY7q to the correct public STEAM Arcade at https://steamarcade-iemb9qev.manus.space/ (not the separate student publishing arcade). Verify its actual public game catalog and S.T.E.A.M. question-pause learning flow.
- [x] Add shared native English/Mexican Spanish resource copy: educational games inspired by classics and traditions around the world, play and learn, keyboard/touch controls, English/Spanish questions and browser-local progress. No account, dashboard progress sync or included license entitlement invented.
- [x] Add World Games Arcade / Arcade de juegos del mundo to shared desktop/mobile Student Life navigation, append the seventh resource to the Student Dashboard with an Educational games / Juegos educativos category and search support, and append the seventh software card on the homepage, /ai-academy and /learning-software. Preserve existing resource order and links.
- [x] Capture the real public arcade catalog with country/field filters and visible game cards, preserve original PNG and source notes outside the repository, upload lossless WebP to managed storage, and add native factual alt/caption text and the existing uncropped fullscreen preview.
- [x] Keep exactly Typebridge, StarNet Quest and Amoxcalli in the paid and school-code catalogs. Update directory counts to seven without expanding school access, pricing, checkout, sign-in or synchronization. Live Stripe deferred and unchanged.
- [x] Actual browser verification: seven loaded, uncropped screenshots/dialogs on all three routes at 1440/en, 390/es, 320/en and 768/es; safe exact arcade links, Escape/focus restoration, chat hidden during/restored after, no overflow/page errors. Student Life and Dashboard checks at 1440/en/es, 390/en/es and 320/es pass; category filtering, search and native switching preserve state.
- [x] Final full suite: 110 test files / 995 tests pass, one opt-in skipped; TypeScript, production build and git diff hygiene pass. No admissions/email/account/database/DNS/domain/payment changes; current Mérida/Denver scope and withdrawn Gap Year preserved.
- [ ] Publish this saved arcade update and verify exact production placement separately; successful deployment notification for the prior six-screenshot release is not proof this new arcade update is published.

## Security remediation 1–4 — 2026-12-07 UTC
- [x] Protect family/student status and payment-history lookups with signed email-verified sessions and live application/email ownership checks. Return minimal scoped data, require explicit returning-family names, remove private autofill, keep identifiers out of query URLs/browser storage, and clear private UI/cache on logout/unmount/timeout.
- [x] Retire public legacy uploads (410 before parsing), reject public document-key/CV reference injection, direct family documents to protected enrollment and retain job applications without optional CV upload. Add live-role/DB-reference-only authenticated UL01 downloads and private-prefix proxy denial, without claiming the production storage gateway obeys Express.
- [x] Add purpose-separated AES-GCM migration with strict key inventory, complete encrypted recovery, bounded IO and source/readback verification. Seven encrypted recovery copies created privately outside repo; no source deletion or document metadata rewrite.
- [ ] Existing-file migration NOT COMPLETE: inventory is 3 application documents + 4 CVs, 7 actual keys and 7 unresolved 403 stub aliases. Conditional PUT returned 412; wildcard condition 501. Explicit immutable-key/content-hash write returned 200 for the first actual key, but signed CloudFront readback still served old plaintext. Migration stopped and verify failed. Need provider origin/key confirmation and cache/access remediation, then successful apply/verify and exact old public URL checks. Aliases/orphans/versioned copies need provider inventory. Old protected admin links fail closed until ciphertext verifies. See scripts/LEGACY_DOCUMENT_MIGRATION.md.
- [x] Escape HTML personalization and sanitize rich HTML/email/blog persistence/display; use empty-sandbox, CSP/no-referrer previews with remote images suppressed. Preserve normal formatting and bulk parent recipients/templates/attachments/history/inbox.
- [x] Centralize live local/Google staff permissions, purpose-separated account-bound sessions and sessionVersion revocation after password/role/activation/logout changes. Additive session columns applied, without password/role/activation changes. Existing staff sessions require fresh login after publication. Read-only verification confirms Buba and Elizabeth remain active admins and pass authorization.
- [x] Guard staff attachments before multipart parsing and afterward; add behavioral local/Google, teacher/deactivated/legacy/revoked denial and forged public document-reference tests without real DB/storage/email side effects.
- [x] Final validation: 119 test files / 1,210 tests pass, one opt-in skipped; TypeScript, production build and diff hygiene pass. Real-browser synthetic portal checks at 1440/390/320, malicious HTML with no execution/tracking and preserved formatting, bilingual required returning-family names/protected enrollment guidance, and no page errors. No real family forms, parent emails, payments or test DB rows submitted.
- [x] Exclude diagnostics, credentials and private recovery files from release; preserve native EN/ES, current Mérida/Denver, withdrawn Gap Year, homepage/Denver/testimonial/software work, three-tool school-code boundary and deferred live Stripe.
- [x] Publication of checkpoint 50929a4f confirmed by deployment notification and earlier live bundle/boundary checks. Unauthenticated portal/payment/private document reads denied; actual retired POST /api/upload-returning-doc returned 410/no-store. Publication did not resolve legacy cached plaintext. Public availability later returned a provider-unavailable fallback from audit environments; account cause is unverified.

## Full technical-audit implementation — authorized 2026-12-07 UTC
- [x] Harden privileged login abuse controls, browser-bound Google OAuth with one-use state/PKCE, owner/family durable session lifecycle and safe auth logging; preserve designated administrators and broad admissions access. Add optional confirmed TOTP/recovery with native EN/es-MX staff UI; no account enrolled or policy enforced by this release.
- [x] Strengthen PDF/JPEG/PNG/Office content identification, durable account/network upload quotas, parser/time/concurrency bounds and inert preview isolation. Optional private ClamAV adapter remains not configured; do not claim uploads are malware-scanned or CDR/quarantine complete.
- [x] Simplify parent-first homepage/navigation into four main groups plus existing-family tools, make newsletter inline and rich chat user-initiated, and coordinate mobile overlays with Escape/focus restoration. Preserve existing media and commissioned content in named expanders.
- [x] Implement four bilingual application stages with associated labels/errors, focusable summary links, Back/language state retention, review and no intermediate send. Restore optional student-only enrollment preparation guidance; retain request-only Mérida visits, truthful status/enrollment/dashboard distinctions and unchanged payment configuration.
- [x] Split all route payloads, centralize private-route policy, disable Meta/Umami including direct campaign callbacks, remove personal booking queries with same-document single-use memory prefill, permit zoom, and add public metadata/robots/sitemap/HTTP 404. Public social embeds remain separate third-party content; full dynamic CMS SSR and initial-JS budget remain open.
- [x] Make legacy-document verification fail incomplete on unresolved aliases and correct origin-before-final-invalidation sequencing. Prepare offline readiness/closure evidence checker and sanitized provider request; no real document, recovery, storage rewrite or deletion operation performed in this implementation.
- [x] Review/apply five additive security tables through migrations 0027–0029; no existing account/password/role/application/document-reference changes. Final DATABASE_URL='' full suite: 137 files / 1,544 tests pass, one opt-in skipped; TypeScript/production build/diff pass. Browser: 18 route/viewport views and 19 interaction checks at 320/390/1440; no page errors/overflow, no real form/email/payment submissions; synthetic malicious preview cannot execute, navigate, submit or load remote images.
- [ ] Provider-dependent blockers remain open until independently evidenced: public hosting restoration; authoritative private storage controls/mapping/inventory; old public-link denial, final scoped CDN invalidation and authenticated original-document integrity. Do not claim these are fixed by source changes.
- [ ] Publish and verify the new audit implementation separately. At 08:07 UTC the canonical domain still returned HTTP 403/provider-unavailable content; cause unverified. Mandatory phishing-resistant MFA, deployed scanning/CDR, structured Denver visit intake, complete CMS SSR, live CWV and the total initial-JS goal remain operational/follow-up work, not completed by passing tests.

## UniversalOne EdTech Time — 2027 Learning Software feature — 2026-12-07
- [x] Add a prominent responsive native EN/es-MX feature above the existing /learning-software directory using the exact UniversalOne EdTech Time brand and 2027 edition label, matching the existing cream/emerald design.
- [x] Describe only the verified 90-minute six-subject daily log/notes, weekly activity card/submission history and bilingual allocation-chart capabilities; no teacher analytics, export, uploads or Google import claims.
- [x] Link the student tracker at exact https://uni1track-lvxubkon.manus.space in a new tab with noopener/noreferrer and clear separate-account guidance. Preserve all seven existing listings, the three-tool license/school-code scope, tuition, campuses and Stripe configuration; leave Stars Timeback unchanged.
- [x] Final DATABASE_URL='' full suite: 138 files / 1,550 tests pass, one opt-in skipped; TypeScript, production build and diff hygiene pass. Browser EN/ES at 320/390/1440: no page errors/overflow/submissions, six intact subject labels, accessible 48px-or-larger CTA, seven unchanged directory cards and seven collapsed license panels. Actual CTA opens exact tracker root in a top-level new tab with null opener. Correct narrow Spanish chip wrapping verified visually.
- [ ] Publish and verify this new feature on production separately. At 08:29–08:35 UTC, both the Academy Learning Software route and the tracker root displayed the provider's “Site unavailable due to unpaid billing” notice. A working authenticated portal session/live feature cannot be verified. No billing, payment, account, Google import or hosting changes performed; prior deployment-success notification is not proof of present availability.

## Visible homepage academic proof and two-hour explanation — 2026-12-07
- [x] Restore the six annual 2025–2026 metrics as visible homepage content directly after the original hero, not inside a closed accordion; preserve values and individual-outcome context. All six values are readable and align in one desktop row.
- [x] Explain why the two-hour AI-supported academic core differs: individual starting point, focused adaptive practice/feedback, teacher review, five 20-minute sessions plus four five-minute breaks, and room for languages/STEAM/sport beyond the core. No unsupported school comparisons or universal acceleration promises.
- [x] Add visible, clearly separate September 2026 highlights (29 learners, 6,506 attempted math questions, 82.3% accuracy, 77 ReadTheory quizzes), with an accessible exact 82.3% meter, full public-report access and retained detailed evidence board.
- [x] Respond to the follow-up 10/10 design goal with a clearer two-hour-first hero in native EN/es-MX, four-step method, contrasting whole-day panel and accessible proportional nine-segment focus/break graphic. Verify 100 focused minutes + 20 break minutes = 120, with 4:1 focus/break segment widths. Correct the existing fourth timetable slot from repeated 8:50–9:10 to 9:15–9:35 in both languages; add regression protection.
- [x] Preserve original hero/slides, programs, testimonials, current Mérida/Denver scope, prices, three-tool school-code licensing, 2027 tracker feature and all security/backend work. No dependencies, new media, database, account, email, payment or domain changes. Stars Timeback unchanged.
- [x] Final DATABASE_URL='' full suite: 140 files / 1,576 tests pass, one opt-in skipped. TypeScript, production build and diff hygiene pass; pre-existing large-chunk warning remains. Actual fresh anonymous browser EN/ES at 320/390/768/1024/1440: no horizontal overflow, clipped evidence text, duplicate IDs or page errors; annual/monthly proof outside closed details, four method steps, exact values and meter, keyboard hero anchor, full monthly expander and >=44px report links verified. Related /ai-academy compact stats and /learning-software tracker/seven listings preserved at 390/1440. No local submissions; third-party Facebook plugin telemetry blocked during validation. Desktop EN and mobile ES final evidence screenshots inspected.
- [ ] Publish and verify the newly saved homepage version on production separately. Fresh actual anonymous Chrome at 10:41:47 UTC returned HTTP 403 and the provider's “Site unavailable due to unpaid billing” notice; a text-extraction service returned older pre-audit content and is not evidence of current availability. No billing/account/hosting actions taken. Graphics/content/visual-appeal assessments apply to current Preview, not public availability or blanket security assurance.

## Visible family voices and Facebook carousel — 2026-12-07
- [x] Place the existing four recorded parent stories and Facebook recommendation carousel directly after academic highlights and before program choices; remove duplicated lower featured-story and hidden testimonial instances while retaining community videos.
- [x] Create a polished, responsive, native EN/es-MX family-story showcase with all four original uncropped parent portraits, exact approved quotations, interview links, manual touch/keyboard navigation and no embedded/autoplaying video. Preserve the existing full interview library, chapters and sharing.
- [x] Refine the Facebook carousel using all five existing attributed original recommendations; lead with Lindseigh/DamaMolikii/Alexa, preserve Luis's educator and Jamar's former-student/community roles and original dates, label counterpart-language translations and original disclosures, honestly identify selected saved content rather than a live feed, and retain the safe official source link. No invented ratings or reviews.
- [x] Preserve academic metrics and the two-hour method, programs/campuses/tuition, 2027 tracker, software entitlements, native language behavior and all backend/security/email/payment work; Stars Timeback unchanged. No dependencies, generated media or backend/database/account/email/payment/hosting changes.
- [x] DATABASE_URL='' final full suite: 142 files / 1,597 tests passed, one opt-in skipped, including the updated original placement assertion and new bilingual homepage/Facebook regressions. TypeScript, production build and diff hygiene pass; pre-existing large-chunk warning remains. Actual anonymous browser EN/ES at 320/390/768/1440 verifies real section order, four complete portraits, exact interview links, all five reviews, wrap/keyboard/physical horizontal touch versus vertical scroll, >=44px controls, native switching with selection retained, original-language disclosures, safe source link, no duplicates/clipped text/overflow/page errors and unchanged interview/library/sharing destinations. No local writes/submissions; third-party Facebook plugin telemetry blocked. Final desktop EN Facebook and mobile ES family screenshots inspected.
- [ ] Publish and verify these family sections on production separately. Fresh anonymous actual browser at 10:58:08 UTC on 7 December 2026 still returned HTTP 403 with provider “Site unavailable due to unpaid billing”; deployment notifications do not prove availability. This work is tested in the Academy Preview; no billing/account/hosting action taken. Existing provider/security blockers remain open.

## Navigation and homepage motion polish — 2026-12-07
- [x] Add a sleek native English/Español sliding navigation toggle for desktop and mobile, preserving persistence, accessibility, focus and instant keyboard/reduced-motion behavior.
- [x] Add progressive one-time homepage section entrances and smooth pointer anchor scrolling with fixed-header clearance, keyboard/deep-link visibility and reduced-motion/no-observer fallbacks; preserve section order and all evidence/media.
- [x] Add a subtle Facebook card hover lift and source-link emphasis, with equivalent keyboard focus cues and no touch/reduced-motion movement; preserve original quotes/roles/source and controls.
- [x] Validate focused/full regressions, TypeScript/build/diff and actual desktop/mobile EN/ES/motion preferences; save a checkpoint and distinguish tested Preview from public hosting availability.
- Validation: actual Chrome at 320/390/768/1440px with both motion preferences; native persistence, mobile menu focus, pointer/keyboard scrolling, one-time entrances, safe Facebook source and fine-pointer-only 3px lift passed. Deep links and runtime reduced-motion changes passed; the new hook's no-observer branch was checked in an isolated real React fixture (existing Embla carousels still require a modern browser). Final suite: 145 files / 1,632 tests passed, one opt-in skipped; TypeScript/build/diff passed. Existing build chunk-size warning remains. Anonymous canonical domain still returned provider HTTP 403 billing-unavailable notice at 11:10:29 UTC; no hosting/billing changes or live-availability claim.

## Official YouTube channel gallery expansion — 2026-12-07
- [x] Verify the owner-supplied @universalonemerida channel and gather public video/Short metadata; use authentic IDs/titles/thumbnails only and do not claim a live feed or exhaustive archive without evidence.
- [x] Expand the existing /media Gallery & Videos page with a responsive searchable/browsable channel library, accessible user-initiated playback and safe YouTube fallbacks; retain existing social media and timeline content, native EN/es-MX and withdrawn Gap Year restrictions.
- [x] Validate gallery metadata, controls, responsive EN/ES rendering, player loading only on request, safe links and existing shared navigation; save the tested scope with the motion enhancements.
- Final library: 132 authentic channel Shorts plus one unmatched existing feature = 133 unique videos; all three prior featured IDs/URLs preserved and deduplicated. Four retired-destination promotions excluded without rewriting any retained published title. Saved snapshot dated 7 Dec 2026, official-channel latest-uploads link, accent-insensitive search, format filters, 12-per-page paging, lazy full-frame thumbnails and failure fallback. Accessible preview creates one no-cookie autoplay=0 iframe only on explicit Play and removes it on close. Actual Chrome EN/ES 320/390/768/1440px search/filter/paging/native state/empty reset/dialog/Escape/focus/safe source/social/timeline/no-overflow/no-page-error checks passed; six original thumbnails loaded and final card/player preview visually checked. No dependencies, backend/database/account/email/payment/DNS changes; all pre-existing security/provider blockers remain open.

## Country-aware enrollment, AI order and Arcade shortcut — 2026-12-11
- [x] Share native EN/es-MX Mexico/USA/Canada/named-Other country controls between public preparation and the initial application. Preserve Mexico and legacy CURP/INE rules; international students use a passport OR their own permanent-resident card (US Green Card / Canadian PR), plus guardian government photo ID. No public document uploads or ID-number collection.
- [x] Save country/identity in existing private profile JSON; authenticated-only country prefill, staff country display, trusted applicability/completeness/cleanup and unsaved-profile upload/submit gates remain intact. No database migration.
- [x] Fix public local/API Other-country placeholder validation and confirmation checklist-only country editing. Initial inquiry country remains optional; protected profile requires a named country when supplied.
- [x] Move the intact seven-tool directory/access banner after AI Academy focus/Pomodoro and morning schedule. Add clear native safe-new-tab Play STEAM Arcade shortcut from the existing seventh resource. Preserve exact three-tool school-code/license scope and 2027 tracker.
- [x] Complete required managed-runtime migration without reinitializing Git or replacing the stack/dependencies: declare existing pnpm dev, verify managed Preview/source-route manifest HTTP 200, preserve logo metadata, add minimal pinned production recipe and explicit esbuild script permission. Frozen lockfile/offline resolution changes neither package manifest nor lockfile. Production entrypoint smoke checks pass for root, three affected pages and route JSON with DATABASE_URL=''.
- [x] Final DATABASE_URL='' suite: 148 test files / 1,689 tests pass, one opt-in skipped; TypeScript/build/diff pass, pre-existing large-chunk warning remains. Browser EN/ES at 320/390/1440 verifies country choices/Other typing/shared fields/unsent review/back, AI order, seven cards, exact Arcade CTA and preserved tracker. Mocked private packets verify saved slots and unsaved gates; additional 320 EN/390 ES intercepted-only success flows verify native country errors and confirmation Canada -> US/Green Card -> Mexico/CURP. No real form, OTP, upload, email, payment or account mutations.
- [ ] Verify this saved version live after checkpoint-triggered publication. Pre-save canonical pages return HTTP 200 but serve older code (no new country selector or standalone Arcade shortcut). Auto-publish is enabled; submission does not establish deployment success/live availability. Historical provider-403 notes above are not current health evidence. Pre-existing historical-document/security follow-ups remain open.

## Student council candidate placeholders — 2026-12-11
- [x] Add the owner's exact nine first names in order—Aiko, Eduardo, Violeta, Stella, Charley, Quin, Gram, Laura, Tonatiuh—to the existing Student Dashboard voting area with equal initials-based, accessibly labeled photo placeholders. Photos and council positions are explicitly pending; no invented portraits, biographies, grades or offices.
- [x] Add a local Council candidates / Candidatos del consejo shortcut and native EN/es-MX candidate-preview-not-ballot guidance. Preserve the exact safe external voting destination, private voting-code boundary, seven-resource directory and three-tool licensing.
- [x] DATABASE_URL='' affected regressions: 3 files / 25 tests pass; TypeScript, production build and diff hygiene pass with the existing chunk warning. Browser EN/ES at 320/390/768/1440 verifies exact name/order, nine accessible equal-size placeholders, native copy, anchor, safe destination, seven original resources and no clipping/overflow/page errors/mutations. Final desktop EN/mobile ES views inspected.
- [ ] Replace placeholders and add council positions when the owner supplies them. This change prepares the Academy candidate display only: the separate ballot portal's actual candidates/races are unchanged and still require access to its original project and race assignments. No ballot votes, election settings, identities, student codes, database, email, payment or account records modified. Checkpoint publication/live verification remain separate.

## Student council owner-supplied portraits — 2026-12-11
- [x] Install the seven labeled photos for Aiko, Eduardo, Violeta, Stella, Charly, Laura and newly appended Aurora in the existing Student Dashboard council preview. Use Charly's latest filename spelling with stable `charley` ID; retain the earlier roster order and all three unsupplied entries. Charly.jpeg and Charly(1).jpeg have identical SHA-256 hashes and appear only once.
- [x] Preserve all eight original JPEGs unchanged outside Git without reopening them for viewing. Create complete 900×1200 metadata-free WebPs and upload seven immutable public managed-storage assets; exact filename/alt/dimension mappings are in the frozen roster. No AI portraits or identity guesses, saved learner-profile facts or council-office assignments.
- [x] Equal 3:4 full-frame `object-contain` portraits with intrinsic dimensions/lazy loading/native alt text; Quin, Gram and Tonatiuh retain initials placeholders. Native EN/es-MX details-pending/preview-not-ballot guidance, safe official external vote link and accessible local image-failure fallback. Preserve local candidate anchor, all seven resources and exact three-tool license/school-code boundaries.
- [x] DATABASE_URL='' focused regressions: 3 files / 27 tests pass; TypeScript, production build and diff hygiene pass (existing chunk-size warning remains). All seven managed assets return HTTP 200 image/webp. Actual browser EN/ES at 320/390/768/1440 verifies exact filename/name mapping, loaded full-frame equal portraits, three missing-photo placeholders, safe link, native copy, seven resources and no overflow/page errors/mutations; blocked-image fallback passes in both languages. Real native English-to-Spanish switching at 390/1440 preserves failed-photo identity/fallback and resources. Final desktop EN and mobile ES rendered council layouts inspected, without reopening uploaded originals.
- [ ] Checkpoint push will trigger the already-enabled automatic publication; this log records validated Preview, not verified live deployment. The independent voting app's actual ballot/candidates/races are unchanged. Council office details and three remaining portraits still await the owner. No database, admissions, email, OTP, enrollment, payment, account, DNS or election mutations; pre-existing historical-document/security follow-ups remain open.

## Quinn and Tonatiuh portrait placement — 2026-12-11
- [x] Add the owner's newly supplied Tonatiuh photo and requested Quinn background/uniform edit to their existing Student Dashboard council cards. Latest display spelling Quinn retains stable `quin` ID/order; all other students and seven prior image URLs are unchanged. Gram alone retains a photo placeholder; council positions still await owner details.
- [x] Preserve original files outside Git without reopening attachments for viewing. Public managed metadata-free WebPs: Quinn 900×1200, Tonatiuh natural 720×1280. Equal 3:4 card regions contain the complete images, including Tonatiuh's full 9:16 frame without cropping or stretching. Native Quinn alt text identifies edited background/uniform. Both new assets return HTTP 200 image/webp.
- [x] DATABASE_URL='' affected regressions: 3 files / 27 tests pass; TypeScript/build/diff pass. Actual EN/ES browser checks at 320/390/768/1440 confirm nine loaded portraits with exact student/asset pairings, Gram-only fallback, equal full-frame regions, safe voting link, seven untouched resources, no overflow/errors/mutations; blocked-image fallback also passes. Final rendered desktop voting preview inspected.
- [ ] Saved Academy preview and checkpoint-triggered publication are separate from verified live deployment. This places portraits in the Academy's Student Dashboard voting preview, NOT in the independent ballot app; the original ballot project link/access is still needed to edit its candidate records/photos. No ballots, election settings, student credentials, database, email, admissions, enrollment, payment or account changes.

## Homeschool curriculum and student licenses — 2026-12-11
- [x] Add native English/es-MX Programs → Homeschool Curriculum & Licenses with a direct `/learning-software#homeschool-licenses` destination. The same exported menu also supplies the footer; preserve the four main menu groups and the separate Existing Families software/license entry.
- [x] Reuse the existing three-tool pricing implementation, not a duplicate store or new page. Add explicit homeschool page/section headings, single-student and same-household family (up to four students) guidance, and a prominent header shortcut. Distinguish software licenses from school enrollment; retain coordinated activation and the included school-code access notice.
- [x] Preserve `#license-plans`, existing tool/card anchors, all seven resources and the separate 2027 tracker. New focusable `#homeschool-licenses` target clears the fixed header; initial page effect respects existing fragments instead of resetting cross-page visitors to the top, with scheduled-frame cleanup.
- [x] Prices remain hidden until the license summary is clicked. Existing MXN/USD, annual/semester, household tiers, annual bundle, school quotes, inquiry links, exact three-tool entitlement and Stripe test/unconfigured warnings remain unchanged. No live-payment enablement or checkout submission.
- [x] Automated focused regressions: 8 files / 207 tests passed with DATABASE_URL=''; final TypeScript, production build and diff hygiene passed. Existing pnpm configuration/chunk-size warnings remain. Actual existing Chrome/Preview checks at 320/390/1440px in EN/es-MX passed 22 anchored renders: real cross-page Programs menu navigation, fixed-header clearance, same-page shortcut, direct fragment reload, native language switching, all seven initial price panels closed, click-to-reveal, currency and duration controls, preserved seven resources/tracker, no duplicate IDs, overflow, page errors or mutation requests. Final desktop EN and mobile ES license-section screenshots inspected; uploaded owner screenshots were not reopened.
- Release boundary: this entry records validated Preview. The following checkpoint push records the saved version and triggers the already-enabled automatic publication; it is not itself fresh verification of the canonical live page. No database, student-code, admissions, email, OTP, enrollment, payment, account, DNS or voting changes in this homeschool scope. Pending voting-flow/race-removal requests and pre-existing historical-document/security follow-ups remain separate.

## Visible curriculum option and family-first pricing — 2026-12-11
- [x] Add a native English/es-MX Homeschool Curriculum Licenses card second in the homepage's visible Programs section, linking to `/learning-software#homeschool-licenses` with its own curriculum-license CTA. Preserve the three original pathways, use the existing design and a narrowly scoped two-by-two grid from 640px, and describe only Typebridge, StarNet Quest and Amoxcalli with individual/same-household up-to-four coverage and no visible prices.
- [x] Feature the existing All-Access Academy Bundle first among pricing offers under the native homeschool family-license heading. Keep its exact annual-family plan, three tools, 12 months, household coverage and approved catalog rates; add unique labeled/scroll-cleared family and individual-tool anchors plus a native comparison link. Preserve the following six tool offers, exactly seven initially closed disclosures, controls, school-code/included access, school quote boundary, checkout-status warnings, 2027 feature and seven-resource directory.
- [x] Extend existing native SSR coverage for the actual visible homepage card, new family-first order, unchanged catalog-derived prices inside disclosures, unique anchors and public-source credential boundary. No new SKU, rates, paid tools, checkout/server/payment configuration, dependency, database, voting, admissions, email or account changes.
- [x] `DATABASE_URL=''` focused validation: 17 test files / 260 tests passed (licensing presentation/inquiries/backend catalog, homepage hero/evidence/native/positioning/rhythm/portal/motion/family voices, journey presentation/behavior/validation, Arcade and AI section order). `DATABASE_URL='' pnpm check`, `DATABASE_URL='' pnpm build` and `git diff --check` passed. Existing pnpm configuration and large-chunk warnings remain. Logs: `/home/ubuntu/curriculum-focused-tests.log`, `/home/ubuntu/curriculum-typescript.log`, `/home/ubuntu/curriculum-build.log`.
- [x] Actual existing Chrome / managed Preview browser checks passed in native EN/es-MX at 320/390/1440px: four visible homepage pathways with the new second card, exact curriculum link, two-by-two desktop layout, first/only annual family bundle, all seven initially closed price panels, correct price reveal, currency and semester controls with the bundle remaining annual, comparison/direct family anchors clearing the fixed header, seven unchanged resources, no duplicate IDs, horizontal overflow, page errors or mutation requests. Final desktop Programs and mobile Spanish family views inspected; uploaded owner images were not reopened.
- Release boundary: save the intended checkpoint and use the existing automatic-publication authorization; publication and fresh canonical live verification remain separate. The pricing email is a draft delivered outside the repository, not sent or saved to CRM. The exact voting source task was found separately, but its task reader returned not_found; no name+5150 or election changes are claimed.

## Student Hub navigation rename — 2026-12-11
- [x] Rename the shared student-resource group from Existing families to Student Hub / Centro del estudiante in desktop navigation, the mobile menu, footer and homepage FAQ/shortcut. Footer reuses the shared localized navigation label. Preserve the internal shared export, all destinations/access rules and legacy `#existing-families` deep link/heading identifiers; no new portal or global replacement of ordinary family/testimonial prose.
- [x] Update affected regressions. With `DATABASE_URL=''`, five focused test files / 39 tests, TypeScript, production build and diff hygiene pass. Existing pnpm/chunk-size warnings remain. Actual existing Chrome checks at 390/1440px in EN/es-MX confirm header/mobile/footer labels, menu opening, unchanged key resource destinations and no horizontal overflow; browser requests limited to GET/HEAD/OPTIONS.
- Release boundary: the following checkpoint push saves the version and triggers the already-enabled automatic publication; canonical live rollout has not been freshly verified. No database, admissions, email, payment, account, DNS, licensing or voting changes.

## LIOTA Camps followed links — 2026-12-15
- [x] Start from verified live revision `b0c2cf89f04f0a51a8b51b4f6a86970debf9aa53`, fast-forwarding the clean existing main branch and preserving the intervening SEO/blog/council work.
- [x] Add one visible native-language footer anchor and replace only the existing EN/ES seasonal LIOTA camps mentions in initial homepage content. Exact English: “Winter Camp for Kids in Conkal, near Mérida” → `https://liotacamps.com/en`; exact Spanish: “Campamento de Invierno en Conkal, cerca de Mérida” → `https://liotacamps.com/`. Ordinary same-tab followed links, no nofollow/sponsored/ugc, dates or prices. Structured inline paragraph parts retain HTML escaping; surrounding copy and existing links unchanged.
- [x] With `DATABASE_URL=''`, six focused files / 192 tests, TypeScript, production build and diff hygiene pass. Existing pnpm/chunk-size warnings remain. Preview HTTP 200 contains both exact initial-HTML anchors. Before/after comparison of every public initial HTML response confirms byte-identical output except the two exact homepage link replacements. Footer SSR verifies both localized visible anchors, followed behavior and the unchanged remaining link inventory.
- Release boundary: automatic publication explicitly disabled and verified false before checkpointing. Save an unpublished checkpoint for owner review/publication; do not deploy or re-enable automatic publication. No database, admissions, email, accounts, Google listing, payment, DNS, domain, voting or unrelated page changes. The user's new screenshot confirms Academy Google Business management controls are accessible; identify the signed-in managing account next.

## Temporary Conkal family guide — 2026-12-29
- [x] Keep the current clean canonical source and add one temporary `/conkal` bridge to exactly `https://universalone.pages.dev/#inicio`, pending owner collection of source files. Shared fixed constants prevent visitor parameters controlling or entering the destination.
- [x] Express direct GET/HEAD returns a reversible 302 with no-store, no-referrer and noindex headers. Lazy client route handles Wouter navigation with location replacement and an accessible native-language manual guide/back-home fallback. No iframe, external import, new form, database or domain change.
- [x] Shared Admissions navigation includes “Conkal · Family Guide” / “Conkal · Guía para familias” after unchanged first Request a Visit; desktop, mobile and footer reuse this item. Description identifies the Spanish-language destination. Preview manifest includes the route once; transitional route excludes indexing, sitemap, telemetry and overlays.
- [x] With `DATABASE_URL=''`, six focused files / 107 tests passed. Actual preview HTTP confirms fixed 302 without synthetic query disclosure and HTTP 200 synchronized route JSON. Actual sandbox-browser Admissions dropdown shows the correct order; clicking the new internal link navigates to the exact parent site with #inicio. Independent read-only review approved the narrow scope without bugs or edits. Existing applications, protected enrollment, visits, Student Hub, pricing, school-code access, programs, LIOTA Camps links and withdrawn Gap Year unchanged.
- Release boundary: save a checkpoint only with automatic publication still false. No publication requested; the `/conkal` link needs owner publication before sharing as a live Academy address. No changes to the parent-hosted site or its claims/content.

- [x] Final TypeScript and production build passed; existing pnpm/chunk-size warnings remain.
