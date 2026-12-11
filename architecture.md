# Universal One International Academy architecture

## Existing application

The preserved application uses React 19, TypeScript, Wouter, Tailwind 4 and Vite, with Express, tRPC 11, Drizzle/MySQL and Vitest. Keep the existing framework, lockfile, repository history and application identity. `pnpm dev` starts `server/_core/index.ts` on port 3000 and serves Vite middleware; `pnpm build` builds the client into `dist/public` and bundles the server into `dist/index.js`; production runs `node dist/index.js`. The same server serves API routes, route-aware initial HTML and static assets.

The migrated managed runtime declares the existing `pnpm dev` command instead of maintaining a separate terminal dev server. `client/public/manus-routes.json` lists source page routes for Preview, independent of published routing. The container recipe installs the unchanged locked dependencies with pinned pnpm 10.4.1, permits esbuild's required installation script, compiles at image build time without database credentials, and runs the existing production entrypoint. Root `/` is the unauthenticated readiness path. Runtime secrets and durable state remain platform environment/database/object storage concerns, not image source or container files.

## Enrollment trust boundary

`shared/enrollmentRequirements.ts` is the common document matrix and country/identity mapping for public preparation, private uploads and trusted completeness. `shared/fullEnrollment.ts` validates saved profiles and retains the no-country legacy Mexico default. The reusable native country and identity controls are shared across public and protected UI.

The public application stores only the existing application fields and country; document preparation is informational. Protected enrollment persists choices in the existing `enrollment_packets.profile` JSON. The server applies saved-profile applicability and completeness rules, retaining private storage, authentication, upload validation and submission authorization. Country prefill comes only from the authenticated packet summary. Staff review reads the saved profile. No new database columns, migrations or public access to enrollment records are introduced.

## Presentation and resources

Reuse the existing cream/emerald editorial design, typography, accessible controls, native English/es-MX contexts and responsive layout. This maintenance scope does not replace original photographs, media, academic evidence, testimonials or branding.

`learningSoftwareDirectory.ts` remains the single seven-resource source of truth. The Arcade shortcut reuses the existing `steam-arcade` resource. Exactly three tools retain school-code/license access. AI Academy changes only local navigation/section placement: focus and morning schedule precede the existing access banner and shared directory.

The Academy Student Dashboard's existing voting card includes `StudentCouncilCandidates`, a native EN/es-MX preview backed by `studentCouncilCandidates.ts`. The frozen roster preserves the previous order and appends Aurora: Aiko, Eduardo, Violeta, Stella, Charly, Quin, Gram, Laura, Tonatiuh, Aurora. Charly follows the latest owner-supplied filename spelling while keeping the stable `charley` ID. Each frozen candidate has only `id`, `name` and optional `photo`; each frozen photo has only `src`, `sourceFilename`, `width`, `height`, `alt` and `altEs`. No learner-profile fields or election records are added.

The seven supplied portraits belong to Aiko, Eduardo, Violeta, Stella, Charly, Laura and Aurora. Original uploaded JPEGs remain unchanged outside the repository. Public presentation uses metadata-stripped, full-frame 900 × 1200 WebP derivatives in durable managed public storage under `/manus-storage/public/`, not temporary sandbox assets. Photo metadata retains the exact source filenames, including `Charly.jpeg`, and native `Portrait of NAME` / `Retrato de NAME` alternatives. Quin, Gram and Tonatiuh retain accessible initials-based placeholders; no portraits or offices are inferred.

Every candidate uses the same responsive 3:4 portrait container. Supplied images use `object-contain`, explicit intrinsic dimensions, lazy loading and asynchronous decoding to retain the complete frame without cropping or distortion. Containers distinguish `data-candidate-photo="portrait"`, `"placeholder"` and the local image-error `"unavailable"` state. A failed image becomes an accessible native-language fallback. The notice identifies the remaining photos and council positions as pending and the cards as a preview rather than a ballot. Photo cards show the pending-position label; missing-photo cards retain the pending-photo label.

The existing heading, native styling and local navigation anchor remain. Voting stays a safe external link to the independent ballot portal, without passing student IDs or voting codes. This photo update does not configure ballot candidates, offices, eligibility, election settings or totals. The seven-resource directory and three-tool school-code/license boundary remain unchanged.

## Verification

Vitest exercises shared country aliases, Mexican parity, passport/PR substitution, protected profile validation, backend applicability/submission/cleanup and page order. TypeScript, production build and diff checks run with an empty database URL. Separate Playwright validation uses unsent synthetic public input, mocked private packets and blocked mutations at 320, 390 and 1440 pixels in native English and Spanish. Existing historical-document exposure/provider follow-up is not declared resolved by these checks.

The student-council presentation tests cover roster order and stable IDs, exact filename/alt mapping, frozen metadata, seven full-frame portraits, three accessible placeholders, 3:4 sizing and native pending copy. A source-level guard covers the local image-error fallback; static rendering alone does not exercise browser load failures. Existing external-ballot privacy, credential separation, navigation and resource-entitlement assertions remain in place.

Council-specific browser validation covers English/Spanish at 320, 390, 768 and 1440 pixels with mutations blocked. It checks actual image loading, exact student/asset mapping, equal full-frame regions, native copy and unchanged resources. Deliberately blocked portrait requests exercise the accessible unavailable state; real English-to-Spanish menu switching at mobile and desktop sizes preserves that student's identity and fallback state.
