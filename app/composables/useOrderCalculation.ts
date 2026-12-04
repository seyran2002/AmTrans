import { computed, type Ref } from 'vue'
import { useSystemSettings } from '~/composables/useSystemSettings'
import { calculateTotalOrderWeights, type PackageDimensionInput } from '~/utils/packageCalculator'
import { roundCurrencyAmount, formatCurrencyAmount } from '~/utils/currency'

export interface OrderDimensionsInput {
  weight?: string
  length?: string
  width?: string
  height?: string
  packages?: PackageDimensionInput[]
}

export interface TariffRateInput {
  pricePerKg?: number | string | null
}

export interface SystemSettingsInput {
  volumetricDivisor?: number | string | null
  minWeight?: number | string | null
}

export function useOrderCalculation(
  dimensions: OrderDimensionsInput,
  routeTariff: Ref<TariffRateInput | null | undefined>,
  settings: Ref<SystemSettingsInput | null | undefined>
) {
  const { volumetricDivisor: defaultDivisor, minWeight: defaultMinWeight } = useSystemSettings()

  const formatPrice = (price?: number | string | null, currency: string = 'AMD'): string => {
    return formatCurrencyAmount(price, currency, false)
  }

  const volumetricDivisor = computed<number>(() => {
    const div = Number(settings.value?.volumetricDivisor)
    return div > 0 ? div : defaultDivisor.value
  })

  const minWeight = computed<number>(() => {
    const min = Number(settings.value?.minWeight)
    return min > 0 ? min : defaultMinWeight.value
  })

  // ─── Multi-Package Support ───────────────────────────────────────────────
  const hasPackages = computed(() => {
    return Boolean(dimensions.packages && dimensions.packages.length > 0)
  })

  const hasEnteredPackageData = computed(() => {
    if (!dimensions.packages || dimensions.packages.length === 0) return false
    return dimensions.packages.some(pkg => {
      const w = parseFloat(String(pkg.weight ?? ''))
      const l = parseFloat(String(pkg.length ?? ''))
      const wi = parseFloat(String(pkg.width ?? ''))
      const h = parseFloat(String(pkg.height ?? ''))
      return (!isNaN(w) && w > 0) || (!isNaN(l) && l > 0 && !isNaN(wi) && wi > 0 && !isNaN(h) && h > 0)
    })
  })

  const aggregateWeights = computed(() => {
    if (!hasPackages.value || !dimensions.packages) return null
    return calculateTotalOrderWeights(dimensions.packages, volumetricDivisor.value)
  })

  // ─── Single-Package Fallback Support ─────────────────────────────────────
  const numericWeightSingle = computed<number | null>(() => {
    if (!dimensions.weight) return null
    const w = parseFloat(dimensions.weight)
    return !isNaN(w) && w > 0 ? w : null
  })

  const numericDimensionsSingle = computed<{ length: number; width: number; height: number } | null>(() => {
    if (!dimensions.length || !dimensions.width || !dimensions.height) return null
    const l = parseFloat(dimensions.length)
    const w = parseFloat(dimensions.width)
    const h = parseFloat(dimensions.height)
    if (!isNaN(l) && l > 0 && !isNaN(w) && w > 0 && !isNaN(h) && h > 0) {
      return { length: l, width: w, height: h }
    }
    return null
  })

  // ─── Unified Weight Metrics ──────────────────────────────────────────────
  const numericWeight = computed<number | null>(() => {
    if (hasPackages.value) {
      if (!hasEnteredPackageData.value) return null
      return aggregateWeights.value ? aggregateWeights.value.totalActualWeight : null
    }
    return numericWeightSingle.value
  })

  const numericDimensions = computed<{ length: number; width: number; height: number } | null>(() => {
    if (hasPackages.value) {
      // First package dimensions or fallback
      const first = dimensions.packages?.[0]
      if (!first) return null
      const l = parseFloat(String(first.length ?? ''))
      const w = parseFloat(String(first.width ?? ''))
      const h = parseFloat(String(first.height ?? ''))
      if (!isNaN(l) && l > 0 && !isNaN(w) && w > 0 && !isNaN(h) && h > 0) {
        return { length: l, width: w, height: h }
      }
      return null
    }
    return numericDimensionsSingle.value
  })

  const volumetricWeight = computed<number | null>(() => {
    if (hasPackages.value) {
      if (!hasEnteredPackageData.value) return null
      return aggregateWeights.value ? aggregateWeights.value.totalVolumetricWeight : null
    }
    if (!numericDimensionsSingle.value) return null
    const { length, width, height } = numericDimensionsSingle.value
    const divisor = volumetricDivisor.value
    const vol = (length * width * height) / divisor
    return Math.round(vol * 100) / 100
  })

  // Chargeable weight: when packages are present, this is the sum of winnerWeight across all packages
  const chargeableWeight = computed<number | null>(() => {
    if (hasPackages.value) {
      if (!hasEnteredPackageData.value) return null
      return aggregateWeights.value ? aggregateWeights.value.totalWinnerWeight : null
    }
    const actual = numericWeightSingle.value
    const vol = volumetricWeight.value
    if (actual === null || vol === null) return null
    return Math.round(Math.max(actual, vol) * 100) / 100
  })

  const isVolumetricLarger = computed<boolean>(() => {
    if (numericWeight.value === null || volumetricWeight.value === null) return false
    return volumetricWeight.value > numericWeight.value
  })

  const tariffPricePerKg = computed<number | null>(() => {
    if (!routeTariff.value?.pricePerKg) return null
    const price = parseFloat(String(routeTariff.value.pricePerKg))
    return !isNaN(price) && price > 0 ? price : null
  })

  // ─── Minimum Chargeable Weight Policy ───────────────────────────────────────
  const billableWeight = computed<number | null>(() => {
    if (chargeableWeight.value === null) return null
    return Math.max(chargeableWeight.value, minWeight.value)
  })

  const minimumPrice = computed<number | null>(() => {
    if (tariffPricePerKg.value === null) return null
    return roundCurrencyAmount(tariffPricePerKg.value * minWeight.value, 'AMD')
  })

  const calculatedOrderPrice = computed<number | null>(() => {
    if (billableWeight.value === null || tariffPricePerKg.value === null) return null
    const total = billableWeight.value * tariffPricePerKg.value
    return roundCurrencyAmount(total, 'AMD')
  })

  return {
    formatPrice,
    volumetricDivisor,
    minWeight,
    numericWeight,
    numericDimensions,
    volumetricWeight,
    chargeableWeight,
    billableWeight,
    isVolumetricLarger,
    tariffPricePerKg,
    minimumPrice,
    calculatedOrderPrice
  }
}
