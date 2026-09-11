export type MerchProductId =
  | "liota-black-shirt"
  | "liota-white-shirt"
  | "liota-white-hat"
  | "uoia-black-shirt"
  | "uoia-white-shirt"
  | "uoia-white-hat"
  | "uoia-black-hat"
  | "l2-espanol-book"
  | "liota-magic-book";

export type MerchCheckoutProduct = {
  id: MerchProductId;
  name: string;
  description: string;
  price: number;
  image: string;
};

/**
 * Server-authoritative merchandise catalogue used to validate every Stripe line item.
 * Prices are stored in MXN centavos so browser-provided amounts are never trusted.
 */
export const MERCH_CHECKOUT_PRODUCTS: MerchCheckoutProduct[] = [
  { id: "liota-black-shirt", name: "LIOTA Institute Logo Tee — Black", description: "Black LIOTA Institute logo T-shirt.", price: 25000, image: "/manus-storage/liota-black-shirt_372adec6.jpeg" },
  { id: "liota-white-shirt", name: "LIOTA Institute Logo Tee — White", description: "White LIOTA Institute logo T-shirt.", price: 25000, image: "/manus-storage/liota-white-shirt_e3e98ab4.jpeg" },
  { id: "liota-white-hat", name: "LIOTA Institute Cap — White", description: "White LIOTA Institute logo cap.", price: 15000, image: "/manus-storage/liota-white-hat_4270b7d3.jpeg" },
  { id: "uoia-black-shirt", name: "UOIA Knowledge Seeker Tee — Black", description: "Black UOIA Knowledge Seeker crest T-shirt.", price: 25000, image: "/manus-storage/uoia-black-shirt_1682e2fb.jpeg" },
  { id: "uoia-white-shirt", name: "UOIA Knowledge Seeker Tee — White", description: "White UOIA Knowledge Seeker crest T-shirt.", price: 25000, image: "/manus-storage/uoia-white-shirt_8ba59fc2.jpeg" },
  { id: "uoia-white-hat", name: "UOIA Knowledge Seeker Cap — White", description: "White UOIA Knowledge Seeker crest cap.", price: 15000, image: "/manus-storage/uoia-white-hat_0dac8ce2.jpeg" },
  { id: "uoia-black-hat", name: "UOIA Knowledge Seeker Cap — Black", description: "Black UOIA Knowledge Seeker crest cap.", price: 15000, image: "/manus-storage/uoia-black-hat_85ad0907.jpeg" },
  { id: "l2-espanol-book", name: "L2 Español — Spanish as a Second Language", description: "LIOTA and SSL Spanish as a Second Language learning book by Sarah Lopes.", price: 50000, image: "/manus-storage/l2-espanol-cover-001_ca9a72e1.png" },
  { id: "liota-magic-book", name: "LIOTA Magic — Spanish Class", description: "LIOTA Magic Spanish Class learning book.", price: 50000, image: "/manus-storage/liota-magic-cover-001_76950735.png" },
];

export function getMerchCheckoutProduct(id: string): MerchCheckoutProduct | undefined {
  return MERCH_CHECKOUT_PRODUCTS.find(product => product.id === id);
}
