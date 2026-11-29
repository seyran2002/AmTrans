import { useApi } from '~/composables/useApi'
import type { ManifestOfficeInfo, ManifestResponse } from '~/types/manifest'

/**
 * useManifestApi
 * Composable providing typed GET methods for cargo manifest endpoints.
 * Automatically attaches Authorization headers via useApi().
 */
export function useManifestApi() {
  const { apiFetch } = useApi()

  /**
   * Fetches available offices with countries for origin/destination route selection.
   * GET /manifests/offices
   */
  const getOffices = async (): Promise<ManifestOfficeInfo[]> => {
    return apiFetch<ManifestOfficeInfo[]>('/manifests/offices')
  }

  /**
   * Fetches cargo manifest for a specific route (fromOfficeId -> toOfficeId).
   * Strictly scopes orders with status: "AIRPORT".
   * GET /manifests?fromOfficeId=...&toOfficeId=...
   */
  const getManifest = async (fromOfficeId: string, toOfficeId: string): Promise<ManifestResponse> => {
    return apiFetch<ManifestResponse>('/manifests', {
      params: {
        fromOfficeId,
        toOfficeId
      }
    })
  }

  return {
    getOffices,
    getManifest
  }
}
