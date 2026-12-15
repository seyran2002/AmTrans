import { ref } from 'vue'
import { useApi } from '~/composables/useApi'
import { useI18n } from '~/composables/useI18n'
import type { Order, OrderStatus } from '~/types/order'

/**
 * Shared order status update logic (used by manage order cards and details header).
 * Uses the same API endpoint/payload as the order details header:
 * PATCH /orders/:id/status  { status }
 */
export function useOrderStatusUpdate() {
  const { apiFetch } = useApi()
  const { t } = useI18n()

  const isUpdating = ref(false)
  const updateError = ref<string | null>(null)
  const updateSuccess = ref(false)

  const clearUpdateMessages = () => {
    updateError.value = null
    updateSuccess.value = false
  }

  const updateOrderStatus = async (
    order: Pick<Order, 'id' | 'status'>,
    newStatus: OrderStatus
  ): Promise<Order | null> => {
    if (!newStatus || newStatus === order.status || isUpdating.value) {
      return null
    }

    // Operators cannot register an order directly from PENDING_ESTIMATE without customer approval
    if (order.status === 'PENDING_ESTIMATE' && newStatus === 'REGISTERED') {
      updateError.value = t('manageOrders.errCustomerApprovalRequired')
      return null
    }

    isUpdating.value = true
    updateError.value = null
    updateSuccess.value = false

    try {
      const updatedOrder = await apiFetch<Order>(`/orders/${order.id}/status`, {
        method: 'PATCH',
        body: { status: newStatus }
      })

      updateSuccess.value = true
      setTimeout(() => {
        updateSuccess.value = false
      }, 2500)

      return updatedOrder ?? null
    } catch (err: any) {
      const serverMsg = err?.data?.message || err?.response?._data?.message || err?.message
      updateError.value = Array.isArray(serverMsg)
        ? serverMsg.join(', ')
        : (typeof serverMsg === 'string' ? serverMsg : 'Failed to update order status.')
      return null
    } finally {
      isUpdating.value = false
    }
  }

  return {
    isUpdating,
    updateError,
    updateSuccess,
    clearUpdateMessages,
    updateOrderStatus
  }
}
