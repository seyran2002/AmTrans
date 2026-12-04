<template>
  <div
    v-if="isInTransit"
    class="pt-3 mt-2 border-t border-slate-100 space-y-2"
  >
    <div class="flex items-center gap-2.5 flex-wrap">
      <span class="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
        <svg class="w-3.5 h-3.5 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 18V6a2 2 0 00-2-2H4a2 2 0 00-2 2v11a1 1 0 001 1h2m6 0H9m10 0h2a1 1 0 001-1v-3.65a1 1 0 00-.22-.624l-3.48-4.35A1 1 0 0017.52 8H14m3 10a2 2 0 11-4 0 2 2 0 014 0zm-10 0a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        <span>{{ t('manageOrders.driver.title') }}:</span>
      </span>

      <!-- Currently Assigned Driver Pill -->
      <span
        v-if="order.driver"
        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-primary/10 text-primary border border-primary/20 text-xs font-bold"
      >
        <span>{{ formatDriverLabel(order.driver) }}</span>
      </span>
      <span
        v-else
        class="text-xs font-medium text-slate-400 italic"
      >
        {{ t('manageOrders.driver.unassigned') }}
      </span>
    </div>

    <!-- Driver Selector Controls (ADMIN & OPERATOR) -->
    <div v-if="canManageDriver" class="flex items-center gap-2 flex-wrap">
      <div
        class="relative inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100/90 transition-all rounded-xl border border-slate-200/90 shadow-2xs px-2.5 py-1.5 text-xs font-bold text-slate-700 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary group"
        :class="{ 'opacity-60 pointer-events-none': isAssigningDriver || isDriversLoading || isLoading }"
      >
        <svg
          v-if="isAssigningDriver || isDriversLoading"
          class="w-3.5 h-3.5 text-primary animate-spin shrink-0"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>

        <select
          id="order-driver-select"
          :value="order.driverId || order.driver?.id || ''"
          :disabled="isAssigningDriver || isDriversLoading || isLoading"
          :aria-label="t('manageOrders.driver.title')"
          @change="handleDriverChange(($event.target as HTMLSelectElement).value || null)"
          class="bg-transparent text-xs font-extrabold text-slate-800 pr-5 pl-0.5 cursor-pointer focus:outline-none appearance-none disabled:cursor-not-allowed max-w-[260px] sm:max-w-xs truncate"
        >
          <option value="">
            {{ isDriversLoading ? t('manageOrders.driver.loadingDrivers') : t('manageOrders.driver.selectPlaceholder') }}
          </option>
          <option
            v-for="drv in drivers"
            :key="drv.id"
            :value="drv.id"
            class="text-slate-800 font-medium py-1"
          >
            {{ formatDriverLabel(drv) }}
          </option>
        </select>

        <svg
          class="w-3.5 h-3.5 text-slate-400 group-hover:text-primary pointer-events-none -ml-4 shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <!-- Clear / Unassign Driver Button -->
      <button
        v-if="order.driver || order.driverId"
        type="button"
        :disabled="isAssigningDriver || isDriversLoading || isLoading"
        @click="handleDriverChange(null)"
        class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-tertiary bg-slate-100 hover:bg-red-50 border border-slate-200/80 hover:border-red-200 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
        <span>{{ t('manageOrders.driver.clear') }}</span>
      </button>

      <!-- Success indicator pill -->
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <span
          v-if="driverSuccess"
          class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-2 py-0.5 rounded-lg shadow-2xs"
        >
          <svg class="w-3 h-3 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
          </svg>
          <span>{{ t('manageOrders.driver.assignedSuccess') }}</span>
        </span>
      </transition>
    </div>

    <!-- Driver Error Alert -->
    <div
      v-if="driverError"
      class="flex items-center justify-between text-xs font-semibold text-tertiary bg-red-50 border border-red-200/90 rounded-xl px-3 py-2 animate-fade-in"
    >
      <span>{{ driverError }}</span>
      <button
        type="button"
        @click="driverError = null"
        class="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer p-0.5 ml-2"
        aria-label="Dismiss error"
      >
        ✕
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useI18n } from '~/composables/useI18n'
import { driverService } from '~/services/driver.service'
import { ordersService } from '~/services/orders.service'
import type { Order } from '~/types/order'
import type { Driver } from '~/types/driver'

interface Props {
  order: Order
  isLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false
})

const emit = defineEmits<{
  (e: 'updated', order: Order): void
  (e: 'refresh'): void
}>()

const { user } = useAuth()
const { t } = useI18n()

const drivers = ref<Driver[]>([])
const isDriversLoading = ref(false)
const isAssigningDriver = ref(false)
const driverError = ref<string | null>(null)
const driverSuccess = ref(false)

const isInTransit = computed<boolean>(() => props.order.status === 'IN_TRANSIT')
const canManageDriver = computed<boolean>(() => {
  const role = user.value?.role?.toUpperCase()
  return role === 'ADMIN' || role === 'OPERATOR'
})

const formatDriverLabel = (driver: Driver): string => {
  const fullName = [driver.name, driver.surname].filter(Boolean).join(' ')
  return driver.phone ? `${fullName} (${driver.phone})` : fullName
}

const loadDrivers = async () => {
  if (!isInTransit.value || !canManageDriver.value || isDriversLoading.value) return
  isDriversLoading.value = true
  driverError.value = null
  try {
    drivers.value = await driverService.getAll()
  } catch (err: any) {
    const serverMsg = err?.data?.message || err?.response?._data?.message || err?.message
    driverError.value = Array.isArray(serverMsg)
      ? serverMsg.join(', ')
      : (typeof serverMsg === 'string' && serverMsg.trim() ? serverMsg : t('manageOrders.driver.errLoadDrivers'))
  } finally {
    isDriversLoading.value = false
  }
}

const handleDriverChange = async (nextDriverId: string | null) => {
  const currentDriverId = props.order.driverId || props.order.driver?.id || null
  if (nextDriverId === currentDriverId || isAssigningDriver.value || !canManageDriver.value) {
    return
  }

  isAssigningDriver.value = true
  driverError.value = null
  driverSuccess.value = false

  try {
    const updatedOrder = await ordersService.assignDriver(props.order.id, nextDriverId)
    driverSuccess.value = true
    setTimeout(() => {
      driverSuccess.value = false
    }, 2500)

    if (updatedOrder) {
      emit('updated', updatedOrder)
    }
    emit('refresh')
  } catch (err: any) {
    const serverMsg = err?.data?.message || err?.response?._data?.message || err?.message
    driverError.value = Array.isArray(serverMsg)
      ? serverMsg.join(', ')
      : (typeof serverMsg === 'string' && serverMsg.trim() ? serverMsg : t('manageOrders.driver.errAssignFailed'))
  } finally {
    isAssigningDriver.value = false
  }
}

watch(
  () => [props.order.status, canManageDriver.value],
  ([status, allowed]) => {
    if (status === 'IN_TRANSIT' && allowed && drivers.value.length === 0) {
      loadDrivers()
    }
  }
)

onMounted(() => {
  if (isInTransit.value && canManageDriver.value) {
    loadDrivers()
  }
})
</script>
