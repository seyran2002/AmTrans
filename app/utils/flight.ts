import type { Country } from '~/types/office'
import { getCountryName } from '~/composables/useOfficeHelpers'
import { formatDate, type FormatDateLocale } from '~/utils/formatDate'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Converts a date-like value into a `YYYY-MM-DD` string.
 * Uses UTC parts for full ISO strings to avoid timezone shifts.
 */
export const toDateOnly = (value: string | Date | null | undefined): string | null => {
  if (!value) return null

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null
    const year = value.getFullYear()
    const month = String(value.getMonth() + 1).padStart(2, '0')
    const day = String(value.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const trimmed = value.trim()
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`
  }

  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) return null

  return toDateOnly(parsed)
}

/**
 * Returns today's date in `YYYY-MM-DD` for the given business timezone.
 * `Intl` parts are used so the date is never shifted by the machine's timezone.
 */
export const getTodayDateOnly = (
  timeZone = 'Asia/Yerevan',
  now: Date = new Date()
): string => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(now)

  const year = parts.find(part => part.type === 'year')?.value ?? ''
  const month = parts.find(part => part.type === 'month')?.value ?? ''
  const day = parts.find(part => part.type === 'day')?.value ?? ''

  return `${year}-${month}-${day}`
}

/**
 * Sorts schedules ascending by their normalized date without mutating input.
 */
export const sortFlightSchedules = <T extends { date: string }>(
  schedules: readonly T[]
): T[] => [...schedules].sort((a, b) => a.date.localeCompare(b.date))

/**
 * Formats a flight date for display, matching the dashboard date style.
 */
export const formatFlightDate = (
  value: string | Date | null | undefined,
  lang?: FormatDateLocale
): string => formatDate(value, lang)

/**
 * Resolves a flight's country from an embedded relation or from the
 * countries list using the stored id.
 */
export const resolveFlightCountry = (
  countryId: string | null | undefined,
  country: Country | null | undefined,
  countries: Country[]
): Country | null => {
  if (country) return country
  if (!countryId) return null
  return countries.find(item => item.id === countryId) ?? null
}

/**
 * Localized country label for a flight side. Falls back to the raw value when
 * the API returned a human-readable country name instead of an id.
 */
export const getFlightCountryLabel = (
  countryId: string | null | undefined,
  country: Country | null | undefined,
  countries: Country[],
  lang = 'en',
  fallback = '—'
): string => {
  const resolved = resolveFlightCountry(countryId, country, countries)
  if (resolved) return getCountryName(resolved, lang)

  if (countryId && !UUID_PATTERN.test(countryId)) {
    return countryId
  }

  return fallback
}

/** Returns the city name, or the localized "All cities" label when empty. */
export const getFlightCityLabel = (
  city: string | null | undefined,
  allCitiesLabel: string
): string => {
  const trimmed = city?.trim()
  return trimmed || allCitiesLabel
}
