export type ProductDownloadOption = {
  label?: string | null;
  url?: string | null;
  badge?: string | null;
  description?: string | null;
  verificationLabel?: string | null;
  verificationUrl?: string | null;
  verificationImageSrc?: string | null;
};

type ProductDownloadContent = {
  downloadLabel?: string | null;
  downloadUrl?: string | null;
  downloadOptions?: ProductDownloadOption[] | null;
};

export type ResolvedProductDownloadAction = {
  label: string;
  url: string;
  badge: string | null;
  description: string | null;
  verificationLabel: string | null;
  verificationUrl: string | null;
  verificationImageSrc: string | null;
};

export function resolveProductDownloadActions(
  _content: ProductDownloadContent | null | undefined,
  _fallbackLabel = "Download"
): ResolvedProductDownloadAction[] {
  return [];
}