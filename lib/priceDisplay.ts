export const USD_CONVERSION_RATE_RUB = 80;

export function rubToRoundedUsd(amountRub: number): number {
  const roundedAnchor = Math.round(amountRub / USD_CONVERSION_RATE_RUB);

  return Math.max(0.9, roundedAnchor - 0.1);
}

export function formatUsdAmount(amountUsd: number): string {
  return `${amountUsd.toFixed(2)} USD`;
}

export function formatRoundedUsd(amountRub: number): string {
  return formatUsdAmount(rubToRoundedUsd(amountRub));
}
