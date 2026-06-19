/**
 * UOIA Program Pricing & Stripe Product Definitions
 * Residency programs: $1,500 USD / €1,500 EUR / £1,500 GBP
 * Mérida local program: $15,000 MXN per month
 */

export type ProgramCurrency = "usd" | "eur" | "gbp" | "mxn";

export interface ProgramPrice {
  currency: ProgramCurrency;
  amount: number; // in smallest currency unit (cents/pence/centavos)
  displayAmount: string;
  displayCurrency: string;
  label: string;
}

export interface Program {
  id: string;
  name: string;
  description: string;
  type: "residency" | "merida";
  prices: ProgramPrice[];
  features: string[];
}

export const PROGRAMS: Program[] = [
  {
    id: "early-years-residency",
    name: "Early Years Residency",
    description: "Ages 3–6 | Immersive multilingual foundation program at our international residency campuses.",
    type: "residency",
    features: [
      "Trilingual immersion (English, Spanish + 1 more)",
      "Solarpunk STEAM foundation",
      "Global campus access (Dallas, Denver, Vienna)",
      "Personalized learning plan",
      "Monthly progress reports",
    ],
    prices: [
      { currency: "usd", amount: 150000, displayAmount: "$1,500", displayCurrency: "USD", label: "United States Dollar" },
      { currency: "eur", amount: 150000, displayAmount: "€1,500", displayCurrency: "EUR", label: "Euro" },
      { currency: "gbp", amount: 150000, displayAmount: "£1,500", displayCurrency: "GBP", label: "British Pound" },
    ],
  },
  {
    id: "primary-residency",
    name: "Primary Residency Program",
    description: "Ages 7–11 | Full STEAM curriculum with polyglot training at international residency campuses.",
    type: "residency",
    features: [
      "Full S.T.E.A.M. curriculum",
      "Polyglot training (3+ languages)",
      "AI & technology integration",
      "Athletic development program",
      "Global campus access",
    ],
    prices: [
      { currency: "usd", amount: 150000, displayAmount: "$1,500", displayCurrency: "USD", label: "United States Dollar" },
      { currency: "eur", amount: 150000, displayAmount: "€1,500", displayCurrency: "EUR", label: "Euro" },
      { currency: "gbp", amount: 150000, displayAmount: "£1,500", displayCurrency: "GBP", label: "British Pound" },
    ],
  },
  {
    id: "secondary-residency",
    name: "Secondary Residency Program",
    description: "Ages 12–18 | Advanced STEAM + athletic excellence at international residency campuses.",
    type: "residency",
    features: [
      "Advanced STEAM & AI curriculum",
      "International athletic program",
      "University preparation",
      "Leadership & entrepreneurship",
      "Global campus access",
    ],
    prices: [
      { currency: "usd", amount: 150000, displayAmount: "$1,500", displayCurrency: "USD", label: "United States Dollar" },
      { currency: "eur", amount: 150000, displayAmount: "€1,500", displayCurrency: "EUR", label: "Euro" },
      { currency: "gbp", amount: 150000, displayAmount: "£1,500", displayCurrency: "GBP", label: "British Pound" },
    ],
  },
  {
    id: "merida-program",
    name: "Mérida Campus Program",
    description: "All ages | Full-time enrollment at our flagship Solarpunk campus in Mérida, Yucatán, Mexico.",
    type: "merida",
    features: [
      "Flagship Solarpunk campus",
      "Full bilingual curriculum (English/Spanish)",
      "STEAM + AI integration",
      "Athletic & arts programs",
      "Local community immersion",
    ],
    prices: [
      { currency: "mxn", amount: 1500000, displayAmount: "$15,000", displayCurrency: "MXN", label: "Mexican Peso (per month)" },
    ],
  },
  {
    id: "athletic-gap-year",
    name: "Athletic Gap Year Program",
    description: "Ages 16–22 | Train. Compete. Transform. 9-month international athletic residency.",
    type: "residency",
    features: [
      "6 months Mexico/USA training",
      "3 months Austria residency",
      "Professional match experience guarantee",
      "College recruitment support",
      "Academic continuation support",
    ],
    prices: [
      { currency: "usd", amount: 150000, displayAmount: "$1,500", displayCurrency: "USD", label: "United States Dollar" },
      { currency: "eur", amount: 150000, displayAmount: "€1,500", displayCurrency: "EUR", label: "Euro" },
      { currency: "gbp", amount: 150000, displayAmount: "£1,500", displayCurrency: "GBP", label: "British Pound" },
    ],
  },
];

export const getProgramById = (id: string): Program | undefined =>
  PROGRAMS.find((p) => p.id === id);

export const getPriceForCurrency = (program: Program, currency: ProgramCurrency): ProgramPrice | undefined =>
  program.prices.find((p) => p.currency === currency);
