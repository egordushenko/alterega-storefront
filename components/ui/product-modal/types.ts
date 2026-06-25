import type { ProductDownloadOption } from "../../../lib/productModalDownloads";

export type ProductModalSection = {
  title: string;
  items: string[];
};

export type ProductModalPurchaseOption = {
  title: string;
  badge: string;
  price: string;
  checkoutProductCode?: string;
  term?: string;
  description?: string;
  cta?: string;
};

export type ProductModalContent = {
  title: string;
  subtitle?: string;
  trialNote?: string | null;
  platformNote?: string | null;
  description?: string;
  sections?: ProductModalSection[];
  purchaseOptions?: ProductModalPurchaseOption[] | null;
  trialDownloadLabel?: string | null;
  trialDownloadUrl?: string | null;
  trialDownloadNote?: string | null;
  proofNote?: string | null;
  price?: string | null;
  cta?: string | null;
  purchaseFootnote?: string | null;
  ctaUrl?: string | null;
  ctaSecondary?: string | null;
  ctaSecondaryUrl?: string | null;
  downloadLabel?: string | null;
  downloadUrl?: string | null;
  downloadOptions?: ProductDownloadOption[] | null;
  heroVideoWebmSrc?: string | null;
  heroVideoSrc?: string | null;
  heroYoutubeVideoId?: string | null;
  heroVideoPoster?: string | null;
  heroVideoAutoplay?: boolean;
  heroVideoLoop?: boolean;
  heroVideoMuted?: boolean;
  heroVideoControls?: boolean;
  heroAudioSrc?: string | null;
};

export type ProductModalMap = Record<string, ProductModalContent>;
