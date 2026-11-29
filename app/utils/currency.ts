export type SupportedCurrency = 'AMD' | 'RUB' | string

/**
 * Unified currency amount rounding policy:
 * - AMD (Armenian Dram):
 *   Smallest physical/payable denomination is 10 AMD (1 and 5 dram coins do not exist in circulation).
 *   Round all calculated/converted/remaining AMD amounts to the nearest 10 using standard half-up rounding:
 *   65505 -> 65510, 65504 -> 65500. Formula: Math.round((abs + Number.EPSILON) / 10) * 10
 *
 * - RUB (Russian Ruble):
 *   Round to nearest whole ruble (e.g. 10909.09 -> 10909, 10909.5 -> 10910).
 *   Formula: Math.round(abs + Number.EPSILON)
 *
 * - Other currencies:
 *   Round to 2 decimal places.
 *
 * - Edge Cases:
 *   Handles 0, negative values, null/undefined/empty string cleanly.
 */
export function roundCurrencyAmount(
  amount: number | string | { toString(): string } | null | undefined,
  currency: SupportedCurrency = 'AMD'
): number {
  if (amount === null || amount === undefined || amount === '') return 0
  const num = typeof amount === 'number' ? amount : Number(amount.toString())
  if (isNaN(num) || num === 0) return 0

  const isNegative = num < 0
  const abs = Math.abs(num)

  let rounded: number
  if (currency === 'AMD') {
    rounded = Math.round((abs + Number.EPSILON) / 10) * 10
  } else if (currency === 'RUB') {
    rounded = Math.round(abs + Number.EPSILON)
  } else {
    rounded = Math.round((abs + Number.EPSILON) * 100) / 100
  }

  return isNegative ? -rounded : rounded
}

/**
 * Formats currency amount using roundCurrencyAmount and locale formatting.
 *
 * @param amount Number, string, or decimal value
 * @param currency 'AMD' | 'RUB' | string
 * @param includeCurrency Whether to append the currency symbol (e.g. '65,510 AMD')
 */
export function formatCurrencyAmount(
  amount: number | string | { toString(): string } | null | undefined,
  currency: SupportedCurrency = 'AMD',
  includeCurrency: boolean = false
): string {
  if (amount === null || amount === undefined || amount === '') {
    return includeCurrency ? `0 ${currency}` : '0'
  }
  const rounded = roundCurrencyAmount(amount, currency)
  const formatted = rounded.toLocaleString('en-US')
  return includeCurrency ? `${formatted} ${currency}` : formatted
}
