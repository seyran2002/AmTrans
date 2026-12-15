import { format, isValid, parseISO, type Locale } from 'date-fns'
import { enUS, hy, ru } from 'date-fns/locale'
import { useI18n, type SupportedLanguage } from '~/composables/useI18n'

export type FormatDateValue = Date | string | null | undefined
export type FormatDateLocale = SupportedLanguage

const DATE_FNS_LOCALES: Record<SupportedLanguage, Locale> = {
  en: enUS,
  hy,
  ru
}

const toDate = (value: FormatDateValue): Date | null => {
  if (value instanceof Date) {
    return isValid(value) ? value : null
  }

  if (typeof value !== 'string') return null

  const trimmed = value.trim()
  if (!trimmed) return null

  const parsed = parseISO(trimmed)
  return isValid(parsed) ? parsed : null
}

/**
 * Formats a `Date` or ISO date string as `MMM, dd, yyyy`.
 * Uses the active application locale when no locale is provided.
 */
export const formatDate = (
  value: FormatDateValue,
  locale?: FormatDateLocale
): string => {
  const date = toDate(value)
  if (!date) return ''

  const activeLocale = locale ?? useI18n().currentLanguage.value ?? 'hy'
  const dateFnsLocale = DATE_FNS_LOCALES[activeLocale] ?? enUS
  const formatted = format(date, 'MMM, dd, yyyy', { locale: dateFnsLocale })

  return formatted.charAt(0).toLocaleUpperCase(activeLocale) + formatted.slice(1)
}
