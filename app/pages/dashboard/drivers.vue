<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useI18n } from '~/composables/useI18n'
import { driverService } from '~/services/driver.service'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import SuccessBanner from '~/components/ui/SuccessBanner.vue'
import DriverModal from '~/components/dashboard/DriverModal.vue'
import DriverOrdersModal from '~/components/dashboard/DriverOrdersModal.vue'
import DeleteConfirmModal from '~/components/dashboard/DeleteConfirmModal.vue'
import type { Driver, CreateDriverPayload, DriverOrdersPrintResponse } from '~/types/driver'

definePageMeta({
  middleware: ['auth', 'admin-or-operator'],
  layout: 'dashboard'
})

const { user } = useAuth()
const { t } = useI18n()

const isAdmin = computed<boolean>(() => user.value?.role?.toUpperCase() === 'ADMIN')

// State
const drivers = ref<Driver[]>([])
const isLoading = ref(false)
const isSubmitting = ref(false)
const isDeleting = ref(false)
const pageErrorMessage = ref<string | null>(null)
const modalError = ref<string | null>(null)
const pageSuccessMessage = ref<string | null>(null)

// Modal states
const isDriverModalOpen = ref(false)
const selectedDriver = ref<Driver | null>(null)
const isDeleteModalOpen = ref(false)
const driverToDelete = ref<Driver | null>(null)
const isOrdersModalOpen = ref(false)
const ordersDriver = ref<Driver | null>(null)
const driverOrdersData = ref<DriverOrdersPrintResponse | null>(null)
const isOrdersLoading = ref(false)
const ordersError = ref<string | null>(null)

const extractErrorMessage = (err: unknown, fallback: string): string => {
  const e = err as { data?: { message?: string | string[] }; response?: { _data?: { message?: string | string[] } }; message?: string }
  const msg = e?.data?.message || e?.response?._data?.message || e?.message
  if (Array.isArray(msg)) return msg.join(', ')
  if (typeof msg === 'string' && msg.trim()) return msg
  return fallback
}

const showSuccess = (msg: string) => {
  pageSuccessMessage.value = msg
  setTimeout(() => { pageSuccessMessage.value = null }, 4000)
}

const fetchDrivers = async () => {
  isLoading.value = true
  pageErrorMessage.value = null
  try {
    drivers.value = await driverService.getAll()
  } catch (err) {
    pageErrorMessage.value = extractErrorMessage(err, t('drivers.errLoadFailed'))
    drivers.value = []
  } finally {
    isLoading.value = false
  }
}

const handleOpenCreateModal = () => {
  if (!isAdmin.value) return
  modalError.value = null
  selectedDriver.value = null
  isDriverModalOpen.value = true
}

const handleOpenEditModal = (driver: Driver) => {
  if (!isAdmin.value) return
  modalError.value = null
  selectedDriver.value = driver
  isDriverModalOpen.value = true
}

const handleCloseDriverModal = () => {
  if (isSubmitting.value) return
  isDriverModalOpen.value = false
  selectedDriver.value = null
  modalError.value = null
}

const handleSaveDriver = async (payload: CreateDriverPayload) => {
  if (!isAdmin.value || isSubmitting.value) return
  isSubmitting.value = true
  modalError.value = null

  try {
    if (selectedDriver.value) {
      const updated = await driverService.update(selectedDriver.value.id, {
        name: payload.name,
        surname: payload.surname ?? null,
        phone: payload.phone
      })
      const idx = drivers.value.findIndex(d => d.id === updated.id)
      if (idx !== -1) {
        drivers.value[idx] = updated
      }
      isDriverModalOpen.value = false
      selectedDriver.value = null
      showSuccess(t('drivers.updateSuccess'))
    } else {
      const created = await driverService.create(payload)
      drivers.value.unshift(created)
      isDriverModalOpen.value = false
      showSuccess(t('drivers.createSuccess'))
    }
  } catch (err) {
    modalError.value = extractErrorMessage(err, t('drivers.errSaveFailed'))
  } finally {
    isSubmitting.value = false
  }
}

const handleOpenDeleteModal = (driver: Driver) => {
  if (!isAdmin.value) return
  modalError.value = null
  driverToDelete.value = driver
  isDeleteModalOpen.value = true
}

const handleCloseDeleteModal = () => {
  if (isDeleting.value) return
  isDeleteModalOpen.value = false
  driverToDelete.value = null
  modalError.value = null
}

const handleConfirmDelete = async () => {
  if (!isAdmin.value || !driverToDelete.value || isDeleting.value) return
  isDeleting.value = true
  modalError.value = null

  try {
    const idToDelete = driverToDelete.value.id
    await driverService.remove(idToDelete)
    drivers.value = drivers.value.filter(d => d.id !== idToDelete)
    isDeleteModalOpen.value = false
    driverToDelete.value = null
    showSuccess(t('drivers.deleteSuccess'))
  } catch (err) {
    modalError.value = extractErrorMessage(err, t('drivers.errDeleteFailed'))
  } finally {
    isDeleting.value = false
  }
}

const handleOpenOrdersModal = async (driver: Driver) => {
  ordersDriver.value = driver
  driverOrdersData.value = null
  ordersError.value = null
  isOrdersModalOpen.value = true
  isOrdersLoading.value = true

  try {
    const res = await driverService.getOrdersByDriver(driver.id)
    if (isOrdersModalOpen.value && ordersDriver.value?.id === driver.id) {
      driverOrdersData.value = res
    }
  } catch (err) {
    if (isOrdersModalOpen.value && ordersDriver.value?.id === driver.id) {
      ordersError.value = extractErrorMessage(err, t('drivers.ordersModal.errLoadFailed'))
    }
  } finally {
    if (ordersDriver.value?.id === driver.id) {
      isOrdersLoading.value = false
    }
  }
}

const handleCloseOrdersModal = () => {
  isOrdersModalOpen.value = false
  ordersDriver.value = null
  driverOrdersData.value = null
  ordersError.value = null
  isOrdersLoading.value = false
}

onMounted(() => {
  fetchDrivers()
})
</script>

<template>
  <div class="max-w-7xl mx-auto space-y-4 sm:space-y-6 [&>.popup]:!mt-0">
    <!-- Header Section -->
    <div class="flex flex-col !mt-0 sm:flex-row items-start justify-between gap-2.5 sm:gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-extrabold text-primary tracking-tight leading-tight">
          {{ t('drivers.title') }}
        </h1>
        <p class="text-slate-500 text-xs sm:text-sm font-medium mt-0.5 sm:mt-1">
          {{ t('drivers.subtitle') }}
        </p>
      </div>

      <div v-if="isAdmin" class="w-full sm:w-auto">
        <BaseButton
          type="button"
          variant="primary"
          size="md"
          :block="false"
          class="w-full sm:w-auto !min-h-[40px] sm:!min-h-[44px]"
          @click="handleOpenCreateModal"
        >
          <svg class="w-4 h-4 sm:w-5 sm:h-5 text-white shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>{{ t('drivers.addDriver') }}</span>
        </BaseButton>
      </div>
    </div>

    <!-- Notification Banners -->
    <SuccessBanner
      v-if="pageSuccessMessage"
      :title="pageSuccessMessage"
    />
    <AlertBanner
      v-if="pageErrorMessage"
      :message="pageErrorMessage"
    />

    <!-- Main Container -->
    <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200/80 transition-all">
      <!-- Loading Skeleton State -->
      <div v-if="isLoading" class="space-y-3 sm:space-y-4 py-3 sm:py-4">
        <div class="h-10 bg-slate-100 rounded-2xl animate-pulse w-full" />
        <div class="space-y-3">
          <div v-for="i in 4" :key="i" class="h-16 bg-slate-50 rounded-2xl animate-pulse w-full" />
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="!isLoading && drivers.length === 0"
        class="text-center py-10 sm:py-12 px-4 max-w-md mx-auto"
      >
        <div class="w-14 h-14 sm:w-16 sm:h-16 bg-primary/10 text-primary rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-3 sm:mb-4 border border-primary/20">
          <svg class="w-7 h-7 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-1">
          {{ t('drivers.emptyTitle') }}
        </h3>
        <p class="text-slate-500 text-xs sm:text-sm mb-5 sm:mb-6 leading-relaxed">
          {{ t('drivers.emptySubtitle') }}
        </p>
        <BaseButton
          v-if="isAdmin"
          type="button"
          variant="secondary"
          size="md"
          :block="false"
          @click="handleOpenCreateModal"
        >
          <svg class="w-5 h-5 text-white shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>{{ t('drivers.addDriver') }}</span>
        </BaseButton>
      </div>

      <!-- Drivers Table -->
      <div v-else class="overflow-x-auto -mx-4 sm:mx-0">
        <table class="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr class="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
              <th class="py-3.5 sm:py-4 px-4 sm:px-6 rounded-l-2xl">{{ t('drivers.name') }}</th>
              <th class="py-3.5 sm:py-4 px-4 sm:px-6">{{ t('drivers.surname') }}</th>
              <th class="py-3.5 sm:py-4 px-4 sm:px-6">
                {{ t('drivers.phone') }}
              </th>
              <th class="py-3.5 sm:py-4 px-4 sm:px-6 text-right rounded-r-2xl">
                {{ t('drivers.actions') }}
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-sm font-medium text-slate-700">
            <tr
              v-for="driver in drivers"
              :key="driver.id"
              class="hover:bg-slate-50/80 transition-colors group"
            >
              <!-- Name -->
              <td class="py-4 px-4 sm:px-6 font-bold text-slate-900">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-xs">
                    {{ driver.name?.[0]?.toUpperCase() || 'D' }}
                  </div>
                  <span>{{ driver.name }}</span>
                </div>
              </td>

              <!-- Surname -->
              <td class="py-4 px-4 sm:px-6">
                {{ driver.surname || '—' }}
              </td>

              <!-- Phone Number -->
              <td class="py-4 px-4 sm:px-6 text-slate-800 font-medium">
                {{ driver.phone }}
              </td>

              <!-- Actions -->
              <td class="py-4 px-4 sm:px-6 text-right">
                <div class="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    @click="handleOpenOrdersModal(driver)"
                    class="p-2 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-xl transition-all cursor-pointer"
                    :title="t('drivers.viewOrders')"
                    :aria-label="t('drivers.viewOrders')"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </button>

                  <button
                    v-if="isAdmin"
                    type="button"
                    @click="handleOpenEditModal(driver)"
                    class="p-2 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-xl transition-all cursor-pointer"
                    :title="t('drivers.edit')"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>

                  <button
                    v-if="isAdmin"
                    type="button"
                    @click="handleOpenDeleteModal(driver)"
                    class="p-2 text-slate-500 hover:text-tertiary hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                    :title="t('drivers.delete')"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Driver Form Modal (Create / Edit, ADMIN only) -->
    <DriverModal
      v-if="isAdmin"
      :is-open="isDriverModalOpen"
      :driver="selectedDriver"
      :is-submitting="isSubmitting"
      :error="modalError"
      @close="handleCloseDriverModal"
      @submit="handleSaveDriver"
    />

    <!-- Delete Confirmation Modal (ADMIN only) -->
    <DeleteConfirmModal
      v-if="isAdmin"
      :is-open="isDeleteModalOpen"
      :title="t('drivers.confirmDeleteTitle')"
      :message="t('drivers.confirmDeleteMessage')"
      :item-title="driverToDelete ? `${driverToDelete.name} ${driverToDelete.surname || ''}`.trim() : ''"
      :item-subtitle="driverToDelete?.phone || ''"
      :cancel-text="t('drivers.cancel')"
      :confirm-text="t('drivers.delete')"
      :deleting-text="t('drivers.deleting')"
      :is-deleting="isDeleting"
      :error="modalError"
      @close="handleCloseDeleteModal"
      @confirm="handleConfirmDelete"
    />
    <!-- Driver Orders Modal -->
    <DriverOrdersModal
      :is-open="isOrdersModalOpen"
      :driver="ordersDriver"
      :orders-data="driverOrdersData"
      :is-loading="isOrdersLoading"
      :error="ordersError"
      @close="handleCloseOrdersModal"
    />
  </div>
</template>
