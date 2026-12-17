const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

/** $1,234 for big numbers, $12.34 under $100 so small bills don't show as $0. */
export function money(value: number): string {
  return Math.abs(value) < 100 ? usdCents.format(value) : usd.format(value);
}

export function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}
