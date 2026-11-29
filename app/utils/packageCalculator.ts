export interface PackageDimensionInput {
  weight?: string | number | null
  length?: string | number | null
  width?: string | number | null
  height?: string | number | null
}

export interface PackageCalculatedWeights {
  actualWeight: number
  volumetricWeight: number
  winnerWeight: number
}

/**
 * Pure TypeScript helper function to calculate volumetric and winner weight for a single package.
 * Guards against empty, NaN, and negative inputs while typing.
 *
 * volumetricWeight = (length * width * height) / divisor (using the existing divisor).
 * winnerWeight = Math.max(weight, volumetricWeight)
 *
 * @param pkg Package dimensions (weight, length, width, height)
 * @param divisor Volumetric divisor (defaults to 6000 or system setting)
 */
export function calculatePackageWinnerWeight(
  pkg: PackageDimensionInput,
  divisor: number = 6000
): PackageCalculatedWeights {
  const safeDivisor = divisor > 0 ? divisor : 6000

  const rawW = typeof pkg.weight === 'number' ? pkg.weight : parseFloat(String(pkg.weight ?? ''))
  const rawL = typeof pkg.length === 'number' ? pkg.length : parseFloat(String(pkg.length ?? ''))
  const rawWi = typeof pkg.width === 'number' ? pkg.width : parseFloat(String(pkg.width ?? ''))
  const rawH = typeof pkg.height === 'number' ? pkg.height : parseFloat(String(pkg.height ?? ''))

  const actualWeight = !isNaN(rawW) && rawW > 0 ? rawW : 0
  const l = !isNaN(rawL) && rawL > 0 ? rawL : 0
  const w = !isNaN(rawWi) && rawWi > 0 ? rawWi : 0
  const h = !isNaN(rawH) && rawH > 0 ? rawH : 0

  const volumetricWeight = (l * w * h) / safeDivisor
  const roundedVolumetric = Math.round(volumetricWeight * 100) / 100
  const roundedActual = Math.round(actualWeight * 100) / 100
  const winnerWeight = Math.round(Math.max(roundedActual, roundedVolumetric) * 100) / 100

  return {
    actualWeight: roundedActual,
    volumetricWeight: roundedVolumetric,
    winnerWeight
  }
}

/**
 * Calculates aggregate weights across all packages.
 * Total order weight is the sum of winnerWeight across all packages.
 */
export function calculateTotalOrderWeights(
  packages: PackageDimensionInput[],
  divisor: number = 6000
): {
  totalActualWeight: number
  totalVolumetricWeight: number
  totalWinnerWeight: number
  perPackage: PackageCalculatedWeights[]
} {
  if (!packages || packages.length === 0) {
    return {
      totalActualWeight: 0,
      totalVolumetricWeight: 0,
      totalWinnerWeight: 0,
      perPackage: []
    }
  }

  const perPackage = packages.map(pkg => calculatePackageWinnerWeight(pkg, divisor))

  let totalActual = 0
  let totalVolumetric = 0
  let totalWinner = 0

  for (const item of perPackage) {
    totalActual += item.actualWeight
    totalVolumetric += item.volumetricWeight
    totalWinner += item.winnerWeight
  }

  return {
    totalActualWeight: Math.round(totalActual * 100) / 100,
    totalVolumetricWeight: Math.round(totalVolumetric * 100) / 100,
    totalWinnerWeight: Math.round(totalWinner * 100) / 100,
    perPackage
  }
}
