import type { ReviewItem } from "../data/reviews";

function hashString(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], seed: number) {
  const rand = mulberry32(seed);
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function getOrderedGridReviews(allReviews: ReviewItem[]) {
  const gridReviews = allReviews.slice(1);
  if (!gridReviews.length) {
    return gridReviews;
  }

  const seed = hashString(gridReviews.map((review) => review.id).join("|"));
  return seededShuffle(gridReviews, seed);
}

export function getReviewSummaryStats(
  allReviews: ReviewItem[],
  reviewCountDb: number,
  baseReviewCount: number,
  baseProductCount = 0
) {
  return {
    reviewCount: baseReviewCount + reviewCountDb,
    productCount: Math.max(
      baseProductCount,
      new Set(allReviews.map((review) => review.product)).size
    )
  };
}
