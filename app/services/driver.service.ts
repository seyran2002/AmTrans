import { useApi } from '~/composables/useApi'
import type {
  Driver,
  CreateDriverPayload,
  UpdateDriverPayload,
  DeleteDriverResponse,
  DriverOrdersPrintResponse
} from '~/types/driver'

/**
 * Driver Service
 * Dedicated service for managing drivers via /drivers endpoints.
 */
export const driverService = {
  /**
   * Fetches all drivers.
   * GET /drivers
   */
  async getAll(): Promise<Driver[]> {
    const { apiFetch } = useApi()

    return await apiFetch<Driver[]>('/drivers', {
      method: 'GET'
    })
  },

  /**
   * Fetches a single driver by ID.
   * GET /drivers/:id
   */
  async getById(id: string): Promise<Driver> {
    const { apiFetch } = useApi()

    return await apiFetch<Driver>(`/drivers/${encodeURIComponent(id)}`, {
      method: 'GET'
    })
  },

  /**
   * Creates a new driver (ADMIN only).
   * POST /drivers
   */
  async create(payload: CreateDriverPayload): Promise<Driver> {
    const { apiFetch } = useApi()

    return await apiFetch<Driver>('/drivers', {
      method: 'POST',
      body: payload
    })
  },

  /**
   * Updates an existing driver by ID (ADMIN only).
   * PATCH /drivers/:id
   */
  async update(id: string, payload: UpdateDriverPayload): Promise<Driver> {
    const { apiFetch } = useApi()

    return await apiFetch<Driver>(`/drivers/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload
    })
  },

  /**
   * Fetches a driver's assigned orders formatted for viewing/printing.
   * GET /drivers/:id/orders/print
   */
  async getOrdersByDriver(driverId: string): Promise<DriverOrdersPrintResponse> {
    const { apiFetch } = useApi()

    return await apiFetch<DriverOrdersPrintResponse>(
      `/drivers/${encodeURIComponent(driverId)}/orders/print`,
      {
        method: 'GET'
      }
    )
  },

  /**
   * Deletes a driver by ID (ADMIN only).
   * DELETE /drivers/:id
   */
  async remove(id: string): Promise<DeleteDriverResponse> {
    const { apiFetch } = useApi()

    return await apiFetch<DeleteDriverResponse>(`/drivers/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    })
  }
}
