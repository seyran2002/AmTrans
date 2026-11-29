import { useApi } from '~/composables/useApi'

export interface CashDeskOperator {
  firstName: string | null
  lastName: string | null
}

export interface CashDeskOffice {
  fullAddress: string
}

export interface CashDeskPaymentItem {
  id: string
  amount: string
  currency: 'AMD' | 'RUB'
  createdAt: string
  operator: CashDeskOperator
  office: CashDeskOffice | null
}

export interface CashDeskResponse {
  items: CashDeskPaymentItem[]
  total: number
}

export interface GetCashDeskParams {
  fromDate?: string
  toDate?: string
  officeId?: string
}

/**
 * Payment Service
 * Dedicated service for payment and cash desk administration endpoints.
 */
export const paymentService = {
  /**
   * Fetches cash desk payments.
   * GET /admin/cash-desk?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD&officeId=...
   */
  async getCashDesk(params?: GetCashDeskParams): Promise<CashDeskResponse> {
    const { apiFetch } = useApi()

    const queryParams = new URLSearchParams()
    if (params?.fromDate && params.fromDate.trim()) {
      queryParams.set('fromDate', params.fromDate.trim())
    }
    if (params?.toDate && params.toDate.trim()) {
      queryParams.set('toDate', params.toDate.trim())
    }
    if (params?.officeId && params.officeId.trim()) {
      queryParams.set('officeId', params.officeId.trim())
    }

    const queryString = queryParams.toString()
    const path = queryString ? `/admin/cash-desk?${queryString}` : '/admin/cash-desk'

    return await apiFetch<CashDeskResponse>(path, {
      method: 'GET'
    })
  }
}

export function usePaymentService() {
  return paymentService
}
