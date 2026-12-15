import { useApi } from '~/composables/useApi'
import type {
  Order,
  SubmitEstimatePayload,
  OrderStatus,
  CreatePaymentPayload,
  CreatePaymentResponse,
  SetAdditionalChargePayload,
  SetAdditionalChargeResponse,
  OriginOfficeSummary
} from '~/types/order'

/**
 * Orders Service
 * Dedicated service for operator order management and tariff estimate workflows.
 */
export const ordersService = {
  /**
   * Submits a proposed shipping price estimate for a PENDING_ESTIMATE order.
   * POST /orders/:id/estimate
   */
  async submitEstimate(orderId: string, payload: SubmitEstimatePayload): Promise<Order> {
    const { apiFetch } = useApi()

    return await apiFetch<Order>(`/orders/${orderId}/estimate`, {
      method: 'POST',
      body: payload
    })
  },

  /**
   * Alternative PATCH method for estimate submission.
   * PATCH /orders/:id/estimate
   */
  async patchEstimate(orderId: string, payload: SubmitEstimatePayload): Promise<Order> {
    const { apiFetch } = useApi()

    return await apiFetch<Order>(`/orders/${orderId}/estimate`, {
      method: 'PATCH',
      body: payload
    })
  },

  /**
   * Fetches a single order by its ID.
   * GET /orders/:id
   */
  async getOrder(orderId: string): Promise<Order> {
    const { apiFetch } = useApi()

    return await apiFetch<Order>(`/orders/${orderId}`, {
      method: 'GET'
    })
  },

  /**
   * Updates an order's status.
   * PATCH /orders/:id/status
   */
  async updateStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const { apiFetch } = useApi()

    return await apiFetch<Order>(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status }
    })
  },

  /**
   * Customer accepts the proposed shipping price estimate.
   * POST /orders/:id/estimate/accept
   */
  async acceptEstimate(orderId: string): Promise<Order> {
    const { apiFetch } = useApi()

    return await apiFetch<Order>(`/orders/${orderId}/estimate/accept`, {
      method: 'POST'
    })
  },

  /**
   * Customer cancels/rejects the proposed shipping price estimate.
   * POST /orders/:id/estimate/cancel
   */
  async cancelEstimate(orderId: string): Promise<Order> {
    const { apiFetch } = useApi()

    return await apiFetch<Order>(`/orders/${orderId}/estimate/cancel`, {
      method: 'POST'
    })
  },

  /**
   * Operator or Admin creates an order (registered or guest customer).
   * POST /orders/operator
   */
  async createByOperator(formData: FormData): Promise<Order> {
    const { getApiUrl } = useApi()
    const token = useCookie<string | null>('auth_token')

    const baseUrl = getApiUrl()
    const headers: Record<string, string> = {}
    if (token.value) {
      headers['Authorization'] = `Bearer ${token.value}`
    }

    const response = await fetch(`${baseUrl}/orders/operator`, {
      method: 'POST',
      headers,
      body: formData
    })

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}))
      const serverMsg = errBody?.message
      const msg = Array.isArray(serverMsg)
        ? serverMsg.join(', ')
        : (typeof serverMsg === 'string' ? serverMsg : 'Failed to create order by operator.')
      throw new Error(msg)
    }

    return await response.json()
  },

  /**
   * Fetches the current RUB → AMD exchange rate from Central Bank of Armenia (cb.am).
   * URL: https://cb.am/latest.json.php?currency=RUB
   * Returns numeric exchange rate (e.g. 4.3698) or null on failure.
   */
  async getRubExchangeRate(): Promise<number | null> {
    try {
      const response = await fetch('https://cb.am/latest.json.php?currency=RUB')
      if (!response.ok) {
        throw new Error(`Failed to fetch exchange rate: ${response.statusText}`)
      }
      const data = await response.json()
      if (data && data.RUB !== undefined) {
        const rate = parseFloat(data.RUB)
        if (!isNaN(rate) && rate > 0) {
          return Number((rate - 0.15).toFixed(4))
        }
      }
      return null
    } catch (err) {
      console.error('Error fetching RUB exchange rate from cb.am:', err)
      return null
    }
  },

  /**
   * Registers a payment for an order.
   * POST /orders/:orderId/payments
   */
  async createPayment(
    orderId: string,
    payload: CreatePaymentPayload
  ): Promise<CreatePaymentResponse> {
    const { apiFetch } = useApi()

    return await apiFetch<CreatePaymentResponse>(`/orders/${orderId}/payments`, {
      method: 'POST',
      body: payload
    })
  },

  /**
   * Fetches origin office summary (total packages quantity and total actual weight).
   * GET /orders/by-office/:officeId/origin-summary
   */
  async getOriginOfficeSummary(officeId: string): Promise<OriginOfficeSummary> {
    const { apiFetch } = useApi()

    return await apiFetch<OriginOfficeSummary>(`/orders/by-office/${officeId}/origin-summary`, {
      method: 'GET'
    })
  },

  /**
   * Sets or updates an order's additional charge (ADMIN/OPERATOR).
   * POST /orders/:orderId/additional-charge
   */
  async setAdditionalCharge(
    orderId: string,
    payload: SetAdditionalChargePayload
  ): Promise<SetAdditionalChargeResponse> {
    const { apiFetch } = useApi()

    return await apiFetch<SetAdditionalChargeResponse>(`/orders/${orderId}/additional-charge`, {
      method: 'POST',
      body: payload
    })
  },

  /**
   * Assigns, changes, or unassigns a driver for an IN_TRANSIT order (ADMIN/OPERATOR).
   * PATCH /orders/:orderId/driver
   */
  async assignDriver(orderId: string, driverId: string | null): Promise<Order> {
    const { apiFetch } = useApi()

    return await apiFetch<Order>(`/orders/${encodeURIComponent(orderId)}/driver`, {
      method: 'PATCH',
      body: { driverId }
    })
  },

  /**
   * Bulk deletes orders by IDs (ADMIN only).
   * DELETE /orders
   */
  async bulkDeleteOrders(orderIds: string[]): Promise<{ deletedCount: number }> {
    const { apiFetch } = useApi()

    return await apiFetch<{ deletedCount: number }>('/orders', {
      method: 'DELETE',
      body: { orderIds }
    })
  }
}

export const getRubExchangeRate = ordersService.getRubExchangeRate

