export const EDTECH_TOOL_IDS = [
  "typebridge",
  "starnetquest",
  "amoxcalli",
  "bundle",
] as const;
export const EDTECH_LICENSE_TERMS = ["semester", "annual"] as const;
export const EDTECH_LICENSE_TIERS = ["individual", "family"] as const;
export const EDTECH_LICENSE_CURRENCIES = ["mxn", "usd"] as const;
export type EdTechToolId = (typeof EDTECH_TOOL_IDS)[number];
export type EdTechLicenseTerm = (typeof EDTECH_LICENSE_TERMS)[number];
export type EdTechLicenseTier = (typeof EDTECH_LICENSE_TIERS)[number];
export type EdTechLicenseCurrency = (typeof EDTECH_LICENSE_CURRENCIES)[number];
export type EdTechLicenseLanguage = "en" | "es";
export type EdTechLicenseProductId = EdTechToolId;
export type EdTechLicenseTermId = EdTechLicenseTerm;
export type EdTechLicenseTierId = EdTechLicenseTier;
export type EdTechLicenseCurrencyId = EdTechLicenseCurrency;
export type EdTechLicenseSelection = {
  productId: EdTechToolId;
  term: EdTechLicenseTerm;
  tier: EdTechLicenseTier;
  currency: EdTechLicenseCurrency;
};

type LicensePrices = Readonly<
  Record<
    EdTechLicenseCurrency,
    Readonly<
      Partial<
        Record<
          EdTechLicenseTerm,
          Readonly<Partial<Record<EdTechLicenseTier, number>>>
        >
      >
    >
  >
>;
type LicenseProduct = Readonly<{ title: string; prices: LicensePrices }>;

/** All prices are integer centavos/cents, not major currency units. */
export const EDTECH_LICENSE_CATALOG = {
  typebridge: {
    title: "TypeBridge",
    prices: {
      mxn: {
        semester: { individual: 45000, family: 85000 },
        annual: { individual: 79000, family: 149000 },
      },
      usd: {
        semester: { individual: 2900, family: 4900 },
        annual: { individual: 4900, family: 8900 },
      },
    },
  },
  starnetquest: {
    title: "StarNet Quest",
    prices: {
      mxn: {
        semester: { individual: 75000, family: 139000 },
        annual: { individual: 129000, family: 239000 },
      },
      usd: {
        semester: { individual: 4500, family: 7900 },
        annual: { individual: 7900, family: 13900 },
      },
    },
  },
  amoxcalli: {
    title: "Amoxcalli",
    prices: {
      mxn: {
        semester: { individual: 65000, family: 99000 },
        annual: { individual: 115000, family: 179000 },
      },
      usd: {
        semester: { individual: 3900, family: 5900 },
        annual: { individual: 6900, family: 9900 },
      },
    },
  },
  bundle: {
    title: "TypeBridge + StarNet Quest + Amoxcalli",
    prices: {
      mxn: { annual: { family: 399000 } },
      usd: { annual: { family: 24900 } },
    },
  },
} as const satisfies Readonly<Record<EdTechToolId, LicenseProduct>>;

// Prevent consumers from accidentally changing the server's approved prices.
function freezeCatalog(value: object): void {
  Object.values(value).forEach(child => {
    if (child !== null && typeof child === "object") freezeCatalog(child);
  });
  Object.freeze(value);
}
freezeCatalog(EDTECH_LICENSE_CATALOG);

export const EDTECH_LICENSE_DURATION_MONTHS = Object.freeze({
  semester: 5,
  annual: 12,
} as const);
/** Family coverage is up to four students in the same household, not four households. */
export const EDTECH_LICENSE_SEAT_COUNTS = Object.freeze({
  individual: 1,
  family: 4,
} as const);

export function validateEdTechLicenseSelection(input: {
  productId: unknown;
  term: unknown;
  tier: unknown;
  currency: unknown;
}): EdTechLicenseSelection {
  if (
    !EDTECH_TOOL_IDS.includes(input.productId as EdTechToolId) ||
    !EDTECH_LICENSE_TERMS.includes(input.term as EdTechLicenseTerm) ||
    !EDTECH_LICENSE_TIERS.includes(input.tier as EdTechLicenseTier) ||
    !EDTECH_LICENSE_CURRENCIES.includes(input.currency as EdTechLicenseCurrency)
  ) {
    throw new Error(
      "Invalid software license selection. School, micro-school, and 5+ student licenses require a quote."
    );
  }
  if (
    input.productId === "bundle" &&
    (input.term !== "annual" || input.tier !== "family")
  ) {
    throw new Error(
      "The three-tool bundle is available only as an annual family license."
    );
  }
  return {
    productId: input.productId,
    term: input.term,
    tier: input.tier,
    currency: input.currency,
  } as EdTechLicenseSelection;
}

export function getEdTechLicensePrice(
  input: Parameters<typeof validateEdTechLicenseSelection>[0]
): number;
export function getEdTechLicensePrice(
  productId: EdTechToolId,
  term: EdTechLicenseTerm,
  tier: EdTechLicenseTier,
  currency: EdTechLicenseCurrency
): number | undefined;
export function getEdTechLicensePrice(
  input: Parameters<typeof validateEdTechLicenseSelection>[0] | EdTechToolId,
  term?: EdTechLicenseTerm,
  tier?: EdTechLicenseTier,
  currency?: EdTechLicenseCurrency
): number | undefined {
  try {
    const selection = validateEdTechLicenseSelection(
      typeof input === "string"
        ? { productId: input, term, tier, currency }
        : input
    );
    const product: LicenseProduct = EDTECH_LICENSE_CATALOG[selection.productId];
    const amount =
      product.prices[selection.currency][selection.term]?.[selection.tier];
    if (amount === undefined || !Number.isSafeInteger(amount) || amount <= 0) {
      throw new Error(
        "No approved price exists for this software license selection."
      );
    }
    return amount;
  } catch (error) {
    if (typeof input === "string") return undefined;
    throw error;
  }
}

export function getEdTechLicenseQuote(
  input: Parameters<typeof validateEdTechLicenseSelection>[0]
) {
  const selection = validateEdTechLicenseSelection(input);
  return {
    ...selection,
    productTitle: EDTECH_LICENSE_CATALOG[selection.productId].title,
    amountMinor: getEdTechLicensePrice(selection),
    seatCount: EDTECH_LICENSE_SEAT_COUNTS[selection.tier],
    durationMonths: EDTECH_LICENSE_DURATION_MONTHS[selection.term],
  };
}
