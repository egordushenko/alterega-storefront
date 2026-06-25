export const RETRY_STATUS_KEY = "retryLater";
export const SUCCESS_STATUS_KEY = "messageSent";
export const OVERSIZED_MESSAGE_ERROR_KEY = "messageTooLong";
export const SHORT_MESSAGE_ERROR_KEY = "messageTooShort";
export const EMPTY_MESSAGE_ERROR_KEY = "emptyMessage";
export const LARGE_ATTACHMENT_ERROR_KEY = "attachmentTooLarge";

export type SupportMessageKey =
  | typeof RETRY_STATUS_KEY
  | typeof SUCCESS_STATUS_KEY
  | typeof OVERSIZED_MESSAGE_ERROR_KEY
  | typeof SHORT_MESSAGE_ERROR_KEY
  | typeof EMPTY_MESSAGE_ERROR_KEY
  | typeof LARGE_ATTACHMENT_ERROR_KEY;

type SupportSubmitErrorInput = {
  isSubmitting: boolean;
  isOverLimit: boolean;
  trimmedMessage: string;
  isValid: boolean;
  minMessageLength: number;
};

export function getSupportSubmitError({
  isSubmitting,
  isOverLimit,
  trimmedMessage,
  isValid,
  minMessageLength
}: SupportSubmitErrorInput): SupportMessageKey | null {
  if (isSubmitting || isOverLimit) {
    return isOverLimit ? OVERSIZED_MESSAGE_ERROR_KEY : RETRY_STATUS_KEY;
  }

  if (trimmedMessage.length > 0 && trimmedMessage.length < minMessageLength) {
    return SHORT_MESSAGE_ERROR_KEY;
  }

  if (!isValid) {
    return EMPTY_MESSAGE_ERROR_KEY;
  }

  return null;
}

export function getSupportAttachmentError(
  fileSizeBytes: number | null,
  maxBytes: number
): SupportMessageKey | null {
  if (fileSizeBytes === null || fileSizeBytes <= maxBytes) {
    return null;
  }

  return LARGE_ATTACHMENT_ERROR_KEY;
}
