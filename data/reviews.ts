export type ReviewLocale = "ru" | "en" | "de";

export type ReviewItem = {
  id: string;
  quote?: string;
  text?: string;
  author: string;
  product: string;
  result: string | null;
  source: string;
  verified: boolean;
};

const reviewsSeed: ReviewItem[] = [
  {
    id: "showcase-review-1",
    quote: "This public showcase keeps the storefront interaction and removes private systems.",
    author: "Fictional editor",
    product: "AEGACut",
    result: "Modal, catalog, and visual flow stay available for inspection.",
    source: "Showcase seed",
    verified: false
  },
  {
    id: "showcase-review-2",
    text: "The UI demonstrates the product catalog and language surface without connecting checkout or analytics.",
    author: "Fictional motion designer",
    product: "AEGA Panel",
    result: "Commercial actions are local placeholders.",
    source: "Showcase seed",
    verified: false
  },
  {
    id: "showcase-review-3",
    text: "Useful as a frontend architecture sample: motion, 3D, product cards, and locale routing in one app.",
    author: "Fictional reviewer",
    product: "Alterega Storefront",
    result: "No backend state is included.",
    source: "Showcase seed",
    verified: false
  }
];

export function getLocalizedReviews(_locale: string): ReviewItem[] {
  return reviewsSeed;
}

export const reviews: ReviewItem[] = getLocalizedReviews("en");