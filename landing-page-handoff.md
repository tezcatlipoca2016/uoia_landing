# Universal One International Academy — Beca Pioneros Landing Page Handoff

**Status:** Completed and published on September 18, 2026  
**Purpose:** Copy this document into a new chat to continue only the Beca Pioneros / Meta lead-magnet landing-page work without carrying the broader website or Game Studio work.

## Live Campaign

The dedicated Spanish campaign is live at:

> **https://universaloneacademy.com/beca-pioneros-ia?utm_source=facebook&utm_medium=paid_social&utm_campaign=beca-pioneros-ia**

The route is `/beca-pioneros-ia`. It is intentionally a focused campaign experience rather than the normal Universal One website shell, so the standard navigation, newsletter prompt, chat, and language switcher do not distract Meta leads.

## User Conversation and Decisions

| Sequence | User direction | Implemented result |
|---|---|---|
| 1 | “take this site landing page and add to our site with a seperate link i can attach to our lead magnet on meta” | Created a distinct UOIA campaign route: `/beca-pioneros-ia`. |
| 2 | Supplied `beca-pioneros-ia.zip` | Rebuilt its Spanish scholarship lead-magnet design within the existing UOIA React/tRPC application. |
| 3 | “this is the VSL make that the top media start the video mute the video with auto play” | The supplied 1:23 `150kfullscholarship.mp4` is the hero media, set to muted autoplay, inline, looped, with accessible native controls and an audio-on hint. |
| 4 | “i added other images to add to our credibility” | Uploaded the supplied authentic campus, community, coding, music, robotics, and educator photos to managed storage and used them in credibility/storytelling sections. |
| 5 | “use this video and make sure it highklighs violeta teh lucky winner form last year correct thumbnail” | Added a Violeta winner-story section using YouTube video ID `tltA8-vKIRA`. |
| 6 | “Place a prominent ‘Apply Now’ call-to-action button directly below the VSL” | Added a full-width lime CTA directly below the hero VSL; it scrolls to the lead form. |
| 7 | Supplied `pasted_content_2.txt` with a Spanish conversion guide | Applied the usable conversion structure: a 12-space urgency bar, evaluation-first CTAs, parent challenge capture, program comparison, Dallas/Denver context, and a three-step process. |
| 8 | Asked to remove the added image and retain the original YouTube thumbnail | Removed the substitute photo from both the VSL poster and the Violeta card. |
| 9 | Clarified with a screenshot: “no its not this is the image repalce it” | Replaced the image-card approach with the **direct, always-visible native YouTube player** for Violeta’s video. The player now shows its original YouTube preview and controls immediately. |

## Current Page Structure

The campaign currently follows this order:

1. A sticky lime admissions urgency bar: **“Admisiones ciclo escolar 2026 · quedan 12 espacios de evaluación individualizada.”**
2. A dark, campaign-only hero with the evaluation-focused headline: **“Que tu hijo quiera ir a la escuela.”**
3. The supplied muted autoplay scholarship VSL at the top-right of the hero.
4. A prominent **“Solicitar evaluación ahora”** button directly below the VSL.
5. A two-step parent lead form.
6. A parent-friendly program comparison covering adaptive academics, technology/IA/S.T.E.A.M., languages and community, arts/movement/wellbeing, and international pathways.
7. A measured, non-guaranteed orientation section about exploring potential Dallas and Denver educational transitions.
8. A Violeta section with the direct YouTube player for `https://youtube.com/shorts/tltA8-vKIRA`.
9. Authentic campus community gallery and additional visual storytelling.
10. A transparent three-step admissions/evaluation explanation, FAQs, and a second form.

## Lead Flow and Meta Tracking

The landing page is wired into the existing UOIA admissions CRM.

| Capability | Current behavior |
|---|---|
| Form flow | Two steps: parent/tutor contact details, then student details and consent. |
| Required fields | Parent name, email, WhatsApp/phone, student name, age, city, principal school challenge, outcome the family hopes for, and contact consent. |
| Eligible campaign age | Ages 5–17. |
| Parent challenge choices | Morning motivation; math/S.T.E.M.; needs greater academic challenge; language learning; other. |
| CRM record | Creates a standard application with `entryPoint: "beca-pioneros-ia"`, `academicInterest: "Beca Pioneros en IA"`, `inquiryType: "scholarship"`, and lead IDs beginning `BPIA-`. |
| Attribution | Captures `utm_source`, `utm_medium`, and `utm_campaign` from the Meta URL and persists them with the CRM record. |
| Meta Pixel | Fires a `Lead` event only after the form submits successfully. |
| Spam protection | Includes a honeypot field; filled honeypot submissions return a normal success result without writing a database record. |
| Notifications | Sends a concise owner notification when a legitimate lead is created. |

## Truthfulness and Safety Decisions

The supplied conversion guide proposed some claims that are not presently verified or formally approved. They were **not** published. Specifically, the campaign does not claim that UOIA is “#1,” “the first micro-academy in the world,” that every student will achieve native fluency, solve 400+ problems a month, access elite networks, or receive a 14-day money-back guarantee.

The current copy retains supportable UOIA positioning: focused adaptive academic practice, daily languages, practical S.T.E.A.M. exploration, human guidance, arts, movement, wellbeing, Mérida/Dallas/Denver learning context, and individualized admissions conversations. The $150,000 MXN / 10-month full-tuition scholarship information remains clearly subject to eligibility, selection, and official rules.

## Current Violeta Player Details

The Violeta story must remain a direct YouTube embed, not a local photo thumbnail or click-to-load substitute card.

```tsx
<iframe
  className="h-full w-full"
  src="https://www.youtube.com/embed/tltA8-vKIRA?rel=0&playsinline=1"
  title="La historia de Violeta, ganadora de la beca"
  loading="eager"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  referrerPolicy="strict-origin-when-cross-origin"
  allowFullScreen
/>
```

The public deployment was checked after propagation. Its published JavaScript bundle contains this exact source, and a live DOM inspection confirmed that the page has this iframe and **does not** retain the old `Reproducir la historia de Violeta` image-button card.

## Important Files

| File | Role |
|---|---|
| `client/src/pages/BecaPionerosIA.tsx` | Entire campaign page, hero VSL, direct Violeta player, forms, conversion sections, and CTA behavior. |
| `client/src/App.tsx` | Registers `/beca-pioneros-ia` and suppresses unrelated global UI for the campaign route. |
| `server/routers.ts` | `becaPioneros.submit` validation, CRM application creation, UTM capture, honeypot handling, notification, and readable parent challenge mapping. |
| `drizzle/schema.ts` | Existing admissions application schema; campaign attribution support is already applied. |
| `client/src/components/MetaPixel.tsx` | Meta Pixel initialization. |
| `server/beca-pioneros.test.ts` | Lead schema, consent, age range, school challenge, and honeypot tests. |
| `server/beca-pioneros-media.test.ts` | Hero VSL, CTA placement, direct Violeta player, credibility media, and conversion-copy regression tests. |
| `todo.md` | The completed Beca Pioneros sprint is listed at lines approximately 753–761. |

## Latest Checkpoint

> **Checkpoint:** `13cbebfa`  
> **Message:** Replaced the Violeta story card’s substitute image and click-to-load state with the direct, visible original YouTube player for `tltA8-vKIRA`.

At the last verified implementation state, the full Vitest suite, TypeScript check, and production build passed.

## Recommended New-Chat Starting Prompt

```text
Continue only the Universal One International Academy Beca Pioneros Meta lead-magnet landing page. Read the attached landing-page-handoff.md first. The page is live at https://universaloneacademy.com/beca-pioneros-ia?utm_source=facebook&utm_medium=paid_social&utm_campaign=beca-pioneros-ia and the current project path is /home/ubuntu/uoia_landing.

Preserve the existing campaign route, two-step consented CRM lead flow, UTM capture, Meta Lead event after successful submission, muted autoplay VSL, and the direct native YouTube player for Violeta video ID tltA8-vKIRA. Do not replace Violeta’s visible YouTube embed with any local image, thumbnail card, or click-to-load replacement.

Use only supportable UOIA claims. Keep the site bilingual in its main experience, parent-friendly, polished, warm, light, professional, privacy-aware, and do not publish unverified superiority claims, outcome guarantees, or refund promises without explicit approval.
```

## Separate, Unstarted Scope

The broader UOIA **Game Studio → Universal Arcade** work is separate from this landing-page campaign. It has not been implemented because it still requires an approved student identity/authentication model, consent/pseudonym policy, educator moderation role definition, and authenticated access to the separate Arcade project or an API/deployment pathway. Do not start that private student sharing system without resolving those requirements.
