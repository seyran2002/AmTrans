import { useApi } from '~/composables/useApi'
import type { ManifestCountryInfo, ManifestResponse } from '~/types/manifest'

/**
 * useManifestApi
 * Composable providing typed GET methods for cargo manifest endpoints.
 * Automatically attaches Authorization headers via useApi().
 */
export function useManifestApi() {
  const { apiFetch } = useApi()

  /**
   * Fetches available countries for origin/destination route selection.
   * GET /manifests/countries
   */
  const getCountries = async (): Promise<ManifestCountryInfo[]> => {
    return apiFetch<ManifestCountryInfo[]>('/manifests/countries')
  }

  /**
   * Fetches cargo manifest for a specific route (fromCountryId -> toCountryId).
   * Strictly scopes orders with status: "AIRPORT".
   * GET /manifests?fromCountryId=...&toCountryId=...
   */
  const getManifest = async (fromCountryId: string, toCountryId: string): Promise<ManifestResponse> => {
    return apiFetch<ManifestResponse>('/manifests', {
      params: {
        fromCountryId,
        toCountryId
      }
    })
  }

  return {
    getCountries,
    getManifest
  }
}
