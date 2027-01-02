# Universal One International Academy requirements

Maintain the existing Universal One International Academy website and repository. This is the continuing migration from the original WebWave site, not a new website. Preserve the current cream/emerald design, original media, academic evidence, parent stories, admissions, staff authorization, protected family enrollment, school inbox and bulk-email tools.

## Languages, programs and access

Use the existing native professional English and Mexican Spanish language system, not Google Translate. Preserve current Mérida and Denver positioning, tuition and scholarships. Keep the Gap Year routes withdrawn until the owner requests otherwise. Leave live Stripe/payment configuration for later.

Preserve the shared seven-resource learning software directory and its exact existing destinations. Only Typebridge, StarNet Quest and Amoxcalli use school-code/paid-license access. School codes remain server-only. Preserve the separate UniversalOne EdTech Time — 2027 tracker feature and describe only its verified capabilities.

## Student Hub navigation

Name the existing student-resource utility “Student Hub” in English and “Centro del estudiante” in Spanish. Use the same label in desktop navigation, the mobile menu, the footer and the homepage resource shortcut. Keep all existing destinations, access rules and the `#existing-families` footer deep link unchanged; this is a display rename, not a new portal.

## LIOTA Camps sister-site links

Provide a visible normal followed link in the existing footer and replace the homepage's existing seasonal LIOTA camps mention with an inline link. English uses exactly “Winter Camp for Kids in Conkal, near Mérida” linking to `https://liotacamps.com/en`; Spanish uses exactly “Campamento de Invierno en Conkal, cerca de Mérida” linking to `https://liotacamps.com/`. Do not add `nofollow`, camp dates or prices, or alter other website content. Base this change on the latest live source, run affected checks and save an unpublished checkpoint; the owner will review and publish. Automatic publication must remain off for this checkpoint.

## Temporary Conkal family guide

While the owner collects the parent-created site's source files, `/conkal` temporarily opens exactly `https://universalone.pages.dev/#inicio`. Add “Conkal · Family Guide” / “Conkal · Guía para familias” to the shared Admissions menu, keeping Request a Visit first; the shared footer includes the same link. Clearly identify the destination as a Spanish-language guide. Use a reversible temporary redirect and a client-navigation fallback, without embedding or copying the external site, forwarding query parameters or collecting new data. Keep this transitional route non-indexed and out of the sitemap until the approved page is hosted here. Preserve existing applications, enrollment, visits, Student Hub, pricing, programs and all other content. Save and validate without publishing; automatic publication remains off.

## Country-aware application and enrollment

The family declares the student's country of origin; do not infer it from location, language or IP. Offer Mexico, United States, Canada and a named Other country, with the same country shared by the public application and its preparation checklist.

Mexico retains the existing CURP and guardian INE requirements and school-level matrix. Legacy protected profiles with no country retain the same Mexican rules. For explicitly international students, require either the student's passport or a permanent-resident card, not both and not CURP. Use Green Card wording for the United States, PR-card wording for Canada, and guardian passport/government-photo-ID guidance instead of INE. Reject unresolved Other/otro placeholders in protected profiles. School identity guidance is not travel or immigration authorization.

The public application is an initial inquiry: no public identity uploads or ID-number collection. Preserve its existing validation, review and back-navigation behavior. Collect required records only through the authenticated protected enrollment packet. Persist country/identity choice in the existing profile JSON; no database migration is required. Existing server-side category checks, encrypted private storage and trusted completeness remain authoritative. Unsaved profile changes block uploads/submission; saved country/identity changes remove incompatible document categories. Staff review displays the saved country and identifies the legacy Mexico default.

## Requested page placement

On `/ai-academy`, show the focus/Pomodoro explanation and morning schedule before the existing school-access banner and seven-tool directory. Preserve the remaining Botany, family resources, elective and online program content.

On `/learning-software`, provide a prominent native-language Play STEAM Arcade shortcut using the existing seventh resource at `https://steamarcade-iemb9qev.manus.space/`. Open it in a new tab with `noopener noreferrer`; do not add an eighth directory card or extend license/school-code entitlements.

## Homeschool curriculum and licenses

The homepage's visible Programs section includes “Homeschool Curriculum Licenses” / “Licencias de currículo para homeschool” immediately after AI Academy, while retaining the language and sport/creativity pathways. Describe Typebridge, StarNet Quest and Amoxcalli, licenses for one student or up to four students in one household, and the distinction from school enrollment. Link to `/learning-software#homeschool-licenses` with “View curriculum licenses” / “Ver licencias de currículo”; do not show prices on this card. Reuse the existing card style with a single mobile column and a balanced two-by-two layout from tablet widths.

Present the existing `/learning-software` license area as a place for homeschool families to buy learning-software licenses for their students. Keep the four main menu groups. Add a Programs link to `/learning-software#homeschool-licenses`, labeled “Homeschool Curriculum & Licenses” / “Currículo y licencias para homeschool”. Its description is “Student and family licenses for learning at home” / “Licencias individuales y familiares para aprender en casa”. Preserve the separate Student Hub “Learning Software & Licenses” / “Software educativo y licencias” link to `/learning-software` and its existing description.

Use the page heading “Homeschool curriculum & learning software.” / “Currículo homeschool y software educativo.” Add a visible header link to `#homeschool-licenses`: “View homeschool curriculum licenses” / “Ver licencias para homeschool”. Keep the original outer `#license-plans`, directory/tool anchors and three `#license-…` card anchors. Give the pricing-heading wrapper the unique ID `homeschool-licenses`, `scroll-mt-28` and `tabIndex={-1}`.

Cross-page menu navigation and direct fragment URLs must reach the existing target after the page renders, rather than reset to the page top. Scroll targets clear the fixed header. Focus the homeschool wrapper with `preventScroll` after scrolling; preserve other existing fragment destinations. Cancel any scheduled animation frame on cleanup and retain the page-top fallback for URLs without a matching target.

The pricing eyebrow is “For homeschool families” / “Para familias homeschool”. Its heading is “Homeschool curriculum & licenses” / “Currículo y licencias para homeschool”. Add this English explanation: “Build your at-home learning routine with Typebridge, StarNet Quest and Amoxcalli. Choose a single-student license or a family license for up to four students in the same household. These are learning-software licenses, not school enrollment.” The Spanish explanation is: “Complementa tu aprendizaje en casa con Typebridge, StarNet Quest y Amoxcalli. Elige una licencia individual o una licencia familiar para hasta cuatro estudiantes del mismo hogar. Son licencias de software educativo, no una inscripción escolar.” Keep the existing currency, duration, price-reveal and coordinated-activation paragraph intact immediately afterward.

Feature the existing annual household bundle first among pricing offers, below the currency/duration controls and checkout-status notice. Its heading is “Homeschool curriculum family license” / “Licencia familiar de currículo homeschool”, with the original “All-Access Academy Bundle” name retained as a subtitle. Keep its exact three tools, 12-month access, up-to-four same-household coverage and approved annual-family rates; do not add a product, semester bundle, single-student bundle or new rate. Use `#family-curriculum-license` and a native “Prefer individual tools? Compare licenses below” / “¿Prefieres herramientas individuales? Compara las licencias abajo” link to `#individual-tool-licenses`, both with fixed-header scroll clearance. Follow with the unchanged six individual-tool offers; retain exactly seven initially collapsed price disclosures.

This is a presentation and navigation change, with no new page, route, resource, price or full-curriculum/accreditation claim. Preserve seven initially collapsed price disclosures, currency and duration choices, the native bilingual Stripe test-mode warning, the three-tool and annual household bundle offers, and included/student-code access. Keep the school/micro-school quote boundary distinct from household licenses. Do not change checkout configuration, payment mode, entitlements or backend behavior. Retain the separate UniversalOne EdTech Time — 2027 feature and all seven directory resources.

## Student council candidate preview

Keep equal, responsive candidate cards in the existing Academy Student Dashboard voting area in this order: Aiko, Eduardo, Violeta, Stella, Charly, Quinn, Gram, Laura, Tonatiuh, Aurora. Aurora is appended to the previous roster. Charly follows the latest owner-supplied photo filename; Quinn follows the latest explicit owner name, replacing the display spelling Quin while retaining the stable `quin` ID and roster position.

Show nine portraits: preserve the seven existing photos for Aiko, Eduardo, Violeta, Stella, Charly, Laura and Aurora, and add Quinn's edited portrait and Tonatiuh's supplied photo. The duplicate Charly upload is not a second student. Quinn's `quinn-academy-portrait.png` is explicitly edited from the owner's photo to match Tonatiuh's black polo and mural background. Its native alternatives are “Portrait of Quinn (edited background and uniform)” / “Retrato de Quinn (fondo y uniforme editados)”. Tonatiuh's source is `WhatsAppImage2026-12-11at10.41.10AM.jpeg`, with “Portrait of Tonatiuh” / “Retrato de Tonatiuh”. Preserve all original sources unchanged outside the repository, without reopening them for viewing.

Display optimized metadata-free WebP copies from durable public site storage. Keep equal 3:4 containers and complete portraits with `object-contain`, without cropping or stretching. The seven existing photos and Quinn remain 900 × 1200; Tonatiuh retains the natural 720 × 1280 dimensions. His 9:16 photo fits full-frame with modest side space, without redrawing.

Gram is the only candidate still awaiting a photo and retains an equally sized accessible initials placeholder. Provide native English/Spanish photo descriptions and an accessible fallback if a portrait fails to load. Do not invent portraits, biographies, grades, offices, campaign claims or saved learner-profile attributes.

Preserve the existing heading and native styling. The notice reads “Council positions and the remaining photos will be added soon. This is a candidate preview, not a ballot.” / “Próximamente añadiremos los cargos del consejo y las fotos restantes. Esta es una presentación de candidaturas, no una boleta de votación.” Below each name, photo cards say “Council position coming soon” / “Cargo del consejo próximamente”; missing-photo cards retain “Photo coming soon” / “Foto próximamente”.

Keep the exact existing safe link to the separate official voting portal. This Academy preview does not configure candidate eligibility/races in that independent app, collect student IDs or voting codes, cast ballots, publish totals or alter election settings. The seven learning resources and school-code licensing remain separate. External ballot source/access is unavailable; actual ballot candidate configuration still requires access to its original project and the remaining office/race details.

## Validation and release

Use `DATABASE_URL=''` for automated tests, checks and builds. Browser validation must use synthetic/mocked protected packets and block application, enrollment, email, OTP, upload, payment and account mutations. Preserve all unrelated working files.

A working Preview, a saved checkpoint and a live deployment are separate states. Report only freshly verified publication/availability. Legacy historical-document containment and other previously documented security/provider blockers remain open unless separately resolved with evidence.

## Search visibility and crawler content

Keep every public marketing route indexable with a route-specific title, meta description, 3–8 keywords, one H1, at least one H2, a canonical URL, an Open Graph/Twitter image and JSON-LD. Keep private forms, portals, staff tools and student records noindex and out of the sitemap. Do not invent `/es/` URLs or `hreflang` variants.

The initial HTML for each public page must contain substantive English and Mexican Spanish program copy, internal links, meaningful images and, on the homepage, visible FAQs matching the FAQ schema. Parent-story pages retain original Spanish video previews and add breadcrumbs, related-story links and video schema without claiming outcomes.

Keep `sitemap.xml` limited to verified public routes, with lastmod and image entries, and keep `robots.txt` consistent with the private-route policy. The default social card is `/og-universal-one.jpg`; parent stories use their original posters. Use the real academy phone number in `tel:` links: `+529901014135`.

Treat published CMS blog articles as indexable public pages only after the server confirms `status=published`. Each article must have a server-rendered body, a 30–60 character title, a 50–160 character description, a self-referencing canonical, article Open Graph metadata, one H1, breadcrumbs and `BlogPosting` schema. Missing, draft or archived slugs must return a real 404 with `noindex`. Include only published articles and their cover images in `sitemap.xml`, with an accurate per-article `lastmod` date, and include server-rendered article links on `/blog` so crawlers do not depend on JavaScript. Do not create separate language URLs or invent `hreflang` variants for articles.

## Teacher Training Institute

Add a public, indexable `/teacher-training` page (alias `/international-teacher-training`) modeled on the audience-first structure of Participate Learning's professional-development site, adapted for UOIA. It recruits working teachers into live UOIA training in STEAM, ESL and AI tools, offered onsite at the Conkal, Mérida academy or live online. Sections: hero, “Getting started. I am a(n)…” audience cards (International Teacher, Online Educator, U.S. School or District Leader), why-train-with-UOIA benefits, three live strands, programs and tuition, optional add-ons, included/not-included lists, sample onsite and online schedules, group pricing and payments, visa and stay, FAQ and a final application CTA. Native English and Mexican Spanish copy only; NavBar “Programs” gains a Teacher Training item; route manifest, SEO content, structured data, sitemap and the Preview route manifest are registered.

Program lengths are 6 weeks, 3 months and 6 months; 6 months is the longest option and matches the 180-day Mexican visitor permit many nationalities receive. Entry rules are the participant's responsibility; UOIA does not sponsor visas or guarantee entry, linking to the official INM site.

All program fees, add-ons and deposits are quoted in USD and paid from the United States or from outside Mexico by international card or USD bank transfer directly to UOIA in Mérida. Owner-set prices (catalog in `shared/teacherTrainingCatalog.ts`): 6-Week Intensive $2,490 onsite / $1,290 online; 3-Month Professional $3,890 onsite / $1,990 online; 6-Month Advanced $6,490 onsite / $3,490 online; add-ons homestay $210/week, apartment $290/week, airport pickup $90, Spanish for Teachers $690, private coaching $450, cultural excursion pack $390; $300 USD deposit; group discount 10% for 3+ teachers and 15% for 6+ from the same school or district. Prices stay hidden inside collapsed native `<details>` disclosures (“Click to see price”) and are excluded from structured data. Live checkout remains out of scope; CTAs go to the existing application and contact flows.
