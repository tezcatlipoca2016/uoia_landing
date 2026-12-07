export const isValidTourEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email.trim());

export type TourBookingPrefill = { email: string; date: string; time: string };
const PREFILL_TTL_MS = 5 * 60 * 1000;
let pending: { value: TourBookingPrefill; expiresAt: number } | undefined;

function displayTime(time: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return time;
  const hour = Number(match[1]);
  return `${hour % 12 || 12}:${match[2]} ${hour >= 12 ? "PM" : "AM"}`;
}

/** Preserved export; deliberately never embeds contact details in the URL.
 * Use navigateToTourBooking for same-document handoff; reload requires re-entry.
 */
export function buildTourBookingUrl(value: TourBookingPrefill): string {
  pending = undefined;
  if (isValidTourEmail(value.email) && /^\d{4}-\d{2}-\d{2}$/.test(value.date)) {
    pending = { value: { email: value.email.trim(), date: value.date, time: displayTime(value.time) }, expiresAt: Date.now() + PREFILL_TTL_MS };
  }
  return "/schedule-visit";
}

/** Wouter observes pushState; no contact details enter history.state or storage. */
export function navigateToTourBooking(value: TourBookingPrefill): void {
  if (typeof window === "undefined") return;
  window.history.pushState(null, "", buildTourBookingUrl(value));
}

export function consumeTourBookingPrefill(): TourBookingPrefill | undefined {
  const handoff = pending;
  pending = undefined;
  if (!handoff || Date.now() >= handoff.expiresAt) return undefined;
  return { ...handoff.value };
}

export const BOOKING_PRIVATE_QUERY_KEYS = ["email", "date", "time", "name", "student", "leadId"] as const;
/** Compatibility cleanup only: old URLs require re-entry rather than persisting PII. */
export function cleanLegacyBookingUrl(input: string): string | undefined {
  if (!/^\/schedule-visit\/?(?:\?|$)/.test(input)) return undefined;
  const url = new URL(input, "https://universaloneacademy.com");
  let changed = false;
  for (const key of Array.from(url.searchParams.keys())) {
    if (BOOKING_PRIVATE_QUERY_KEYS.some(privateKey => privateKey.toLowerCase() === key.toLowerCase())) {
      url.searchParams.delete(key);
      changed = true;
    }
  }
  return changed ? `${url.pathname}${url.search}${url.hash}` : undefined;
}
