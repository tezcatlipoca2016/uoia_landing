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

The Academy Student Dashboard's existing voting card includes `StudentCouncilCandidates`, a static native EN/es-MX preview sourced from the owner's nine exact first names in `studentCouncilCandidates.ts`. Equal initials-based photo placeholders are explicitly labeled, without inferred images or offices. A local navigation anchor makes the preview discoverable. Voting remains a safe external link to the independent ballot portal; no election records, voter credentials or ballot mutations are managed here.

## Verification

Vitest exercises shared country aliases, Mexican parity, passport/PR substitution, protected profile validation, backend applicability/submission/cleanup and page order. TypeScript, production build and diff checks run with an empty database URL. Separate Playwright validation uses unsent synthetic public input, mocked private packets and blocked mutations at 320, 390 and 1440 pixels in native English and Spanish. Existing historical-document exposure/provider follow-up is not declared resolved by these checks.
