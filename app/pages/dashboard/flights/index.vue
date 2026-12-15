<template>
  <div class="max-w-7xl mx-auto space-y-4 sm:space-y-6 [&>.popup]:!mt-0">
    <!-- Header -->
    <div class="flex flex-col !mt-0 sm:flex-row items-start justify-between gap-2.5 sm:gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-extrabold text-primary tracking-tight leading-tight">
          {{ t('flights.title') }}
        </h1>
        <p class="text-slate-500 text-xs sm:text-sm font-medium mt-0.5 sm:mt-1">
          {{ t('flights.subtitle') }}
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
          <span>{{ t('flights.addFlight') }}</span>
        </BaseButton>
      </div>
    </div>

    <!-- Notifications -->
    <SuccessBanner v-if="successMessage" :title="successMessage" />
    <AlertBanner v-if="pageError" :message="pageError" />

    <!-- Filters -->
    <FlightsFilters
      :search="filters.search"
      :from-country-id="filters.fromCountryId"
      :to-country-id="filters.toCountryId"
      :countries="countries"
      :has-filters="hasActiveFilters"
      @update:search="filters.search = $event"
      @update:from-country-id="filters.fromCountryId = $event"
      @update:to-country-id="filters.toCountryId = $event"
      @reset="resetFilters"
    />

    <!-- Content card -->
    <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200/80 transition-all">
      <!-- Loading -->
      <div v-if="isLoading" class="space-y-3 sm:space-y-4 py-3 sm:py-4">
        <div class="h-10 bg-slate-100 rounded-2xl animate-pulse w-full" />
        <div class="space-y-3">
          <div v-for="i in 4" :key="i" class="h-16 bg-slate-50 rounded-2xl animate-pulse w-full" />
        </div>
      </div>

      <!-- No flights at all -->
      <div
        v-else-if="flights.length === 0"
        class="text-center py-10 sm:py-12 px-4 max-w-md mx-auto"
      >
        <div class="w-14 h-14 sm:w-16 sm:h-16 bg-primary/10 text-primary rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-3 sm:mb-4 border border-primary/20">
          <svg class="w-7 h-7 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a.7.7 0 0 0-.7 1.2l5.4 3.4-3.7 3.7-2-.4a.7.7 0 0 0-.7 1.1l2.4 2.4 2.4 2.4a.7.7 0 0 0 1.1-.7l-.4-2 3.7-3.7 3.4 5.4a.7.7 0 0 0 1.2-.7z" />
          </svg>
        </div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-1">
          {{ t('flights.emptyTitle') }}
        </h3>
        <p class="text-slate-500 text-xs sm:text-sm mb-5 sm:mb-6 leading-relaxed">
          {{ t('flights.emptySubtitleNoFlights') }}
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
          <span>{{ t('flights.addFlight') }}</span>
        </BaseButton>
      </div>

      <!-- Filters produced no results -->
      <div
        v-else-if="filteredFlights.length === 0"
        class="text-center py-10 sm:py-12 px-4 max-w-md mx-auto"
      >
        <div class="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-slate-200">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0z" />
          </svg>
        </div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-1">
          {{ t('flights.emptyTitle') }}
        </h3>
        <p class="text-slate-500 text-xs sm:text-sm mb-5 leading-relaxed">
          {{ t('flights.emptySubtitle') }}
        </p>
        <BaseButton
          type="button"
          variant="outline"
          size="md"
          :block="false"
          @click="resetFilters"
        >
          {{ t('flights.resetFilters') }}
        </BaseButton>
      </div>

      <!-- Table -->
      <template v-else>
        <FlightsTable
          :flights="filteredFlights"
          :countries="countries"
          :can-manage="isAdmin"
          @edit="handleOpenEditModal"
          @delete="handleOpenDeleteModal"
          @schedules="handleOpenSchedulesModal"
        />
      </template>
    </div>

    <!-- Create / edit modal -->
    <FlightModal
      v-if="isAdmin"
      :is-open="isFlightModalOpen"
      :flight="selectedFlight"
      :countries="countries"
      :is-submitting="isSubmitting"
      :error="modalError"
      @close="handleCloseFlightModal"
      @submit="handleSaveFlight"
    />

    <!-- Schedule management modal -->
    <FlightSchedulesModal
      v-if="isAdmin"
      :is-open="isScheduleModalOpen"
      :flight="scheduleFlight"
      :is-loading="isSchedulesLoading"
      :is-submitting="isScheduleSubmitting"
      :is-deleting="isScheduleDeleting"
      :error="scheduleModalError"
      @close="handleCloseSchedulesModal"
      @add="handleAddSchedule"
      @update="handleUpdateSchedule"
      @delete="handleOpenScheduleDeleteModal"
    />

    <!-- Delete confirmation -->
    <DeleteConfirmModal
      v-if="isAdmin"
      :is-open="isDeleteModalOpen"
      :title="t('flights.confirmDeleteTitle')"
      :message="t('flights.confirmDeleteMessage')"
      :item-title="deleteItemTitle"
      :item-subtitle="deleteItemSubtitle"
      :cancel-text="t('flights.cancel')"
      :confirm-text="t('flights.delete')"
      :deleting-text="t('flights.deleting')"
      :is-deleting="isDeleting"
      :error="modalError"
      @close="handleCloseDeleteModal"
      @confirm="handleConfirmDelete"
    />

    <!-- Delete schedule confirmation -->
    <DeleteConfirmModal
      v-if="isAdmin"
      :is-open="isScheduleDeleteModalOpen"
      :title="t('flights.confirmDeleteScheduleTitle')"
      :message="t('flights.confirmDeleteScheduleMessage')"
      :item-title="scheduleDeleteItemTitle"
      :item-subtitle="scheduleDeleteItemSubtitle"
      :cancel-text="t('flights.cancel')"
      :confirm-text="t('flights.delete')"
      :deleting-text="t('flights.deleting')"
      :is-deleting="isScheduleDeleting"
      :error="scheduleModalError"
      @close="handleCloseScheduleDeleteModal"
      @confirm="handleConfirmDeleteSchedule"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useI18n } from '~/composables/useI18n'
import { useCountries } from '~/composables/useCountries'
import { useFlights } from '~/composables/useFlights'
import {
  formatFlightDate,
  getFlightCityLabel,
  getFlightCountryLabel
} from '~/utils/flight'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import SuccessBanner from '~/components/ui/SuccessBanner.vue'
import FlightsFilters from '~/components/dashboard/flights/FlightsFilters.vue'
import FlightsTable from '~/components/dashboard/flights/FlightsTable.vue'
import FlightModal from '~/components/dashboard/flights/FlightModal.vue'
import FlightSchedulesModal from '~/components/dashboard/flights/FlightSchedulesModal.vue'
import DeleteConfirmModal from '~/components/dashboard/DeleteConfirmModal.vue'
import type { Flight, FlightSchedule, CreateFlightPayload } from '~/types/flight'

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'dashboard'
})

const { user } = useAuth()
const { t, currentLanguage } = useI18n()

const isAdmin = computed<boolean>(() => user.value?.role?.toUpperCase() === 'ADMIN')

const { countries, fetchCountries } = useCountries()

const {
  flights,
  filteredFlights,
  isLoading,
  isSubmitting,
  isDeleting,
  isSchedulesLoading,
  isScheduleSubmitting,
  isScheduleDeleting,
  error: flightsError,
  actionError,
  scheduleError,
  filters,
  hasActiveFilters,
  fetchFlights,
  createFlight,
  updateFlight,
  deleteFlight,
  loadSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  resetFilters,
  clearActionError,
  clearScheduleError
} = useFlights(countries)

const isFlightModalOpen = ref(false)
const selectedFlight = ref<Flight | null>(null)
const isDeleteModalOpen = ref(false)
const flightToDelete = ref<Flight | null>(null)

const isScheduleModalOpen = ref(false)
const scheduleFlight = ref<Flight | null>(null)
const isScheduleDeleteModalOpen = ref(false)
const scheduleToDelete = ref<FlightSchedule | null>(null)

const successMessage = ref<string | null>(null)

const ERROR_KEYS: Record<string, string> = {
  'Failed to load flights.': 'flights.errLoadFailed',
  'Failed to save flight.': 'flights.errSaveFailed',
  'Failed to delete flight.': 'flights.errDeleteFailed',
  'Failed to load schedules.': 'flights.errSchedulesLoadFailed',
  'Failed to save schedule.': 'flights.errScheduleSaveFailed',
  'Failed to delete schedule.': 'flights.errScheduleDeleteFailed'
}

const localizeError = (message: string | null): string | null => {
  if (!message) return null
  const key = ERROR_KEYS[message]
  return key ? t(key) : message
}

const pageError = computed(() => localizeError(flightsError.value))
const modalError = computed(() => localizeError(actionError.value))
const scheduleModalError = computed(() => localizeError(scheduleError.value))

const showSuccess = (message: string) => {
  successMessage.value = message
  setTimeout(() => {
    successMessage.value = null
  }, 4000)
}

const countryLabel = (flight: Flight, side: 'from' | 'to'): string => {
  return getFlightCountryLabel(
    side === 'from' ? flight.fromCountryId : flight.toCountryId,
    side === 'from' ? flight.fromCountry : flight.toCountry,
    countries.value,
    currentLanguage.value
  )
}

const deleteItemTitle = computed(() => {
  const flight = flightToDelete.value
  if (!flight) return ''
  return `${countryLabel(flight, 'from')} → ${countryLabel(flight, 'to')}`
})

const deleteItemSubtitle = computed(() => {
  const flight = flightToDelete.value
  if (!flight) return ''

  const allCities = t('flights.allCities')
  const fromCity = getFlightCityLabel(flight.fromCity, allCities)
  const toCity = getFlightCityLabel(flight.toCity, allCities)
  return `${fromCity} → ${toCity}`
})

const handleOpenCreateModal = () => {
  if (!isAdmin.value) return
  clearActionError()
  selectedFlight.value = null
  isFlightModalOpen.value = true
}

const handleOpenEditModal = (flight: Flight) => {
  if (!isAdmin.value) return
  clearActionError()
  selectedFlight.value = flight
  isFlightModalOpen.value = true
}

const handleCloseFlightModal = () => {
  if (isSubmitting.value) return
  isFlightModalOpen.value = false
  selectedFlight.value = null
  clearActionError()
}

const handleSaveFlight = async (payload: CreateFlightPayload) => {
  if (!isAdmin.value || isSubmitting.value) return

  if (selectedFlight.value) {
    const updated = await updateFlight(selectedFlight.value.id, payload)
    if (updated) {
      isFlightModalOpen.value = false
      selectedFlight.value = null
      showSuccess(t('flights.updateSuccess'))
    }
    return
  }

  const created = await createFlight(payload)
  if (created) {
    isFlightModalOpen.value = false
    showSuccess(t('flights.createSuccess'))
  }
}

const handleOpenDeleteModal = (flight: Flight) => {
  if (!isAdmin.value) return
  clearActionError()
  flightToDelete.value = flight
  isDeleteModalOpen.value = true
}

const handleCloseDeleteModal = () => {
  if (isDeleting.value) return
  isDeleteModalOpen.value = false
  flightToDelete.value = null
  clearActionError()
}

const handleConfirmDelete = async () => {
  if (!isAdmin.value || !flightToDelete.value || isDeleting.value) return

  const success = await deleteFlight(flightToDelete.value.id)
  if (success) {
    isDeleteModalOpen.value = false
    flightToDelete.value = null
    showSuccess(t('flights.deleteSuccess'))
  }
}

const flightRouteLabel = (flight: Flight): string => {
  const allCities = t('flights.allCities')
  const fromCity = getFlightCityLabel(flight.fromCity, allCities)
  const toCity = getFlightCityLabel(flight.toCity, allCities)
  return `${countryLabel(flight, 'from')} (${fromCity}) → ${countryLabel(flight, 'to')} (${toCity})`
}

const handleOpenSchedulesModal = async (flight: Flight) => {
  if (!isAdmin.value) return

  clearScheduleError()
  scheduleFlight.value = flight
  isScheduleModalOpen.value = true

  const updated = await loadSchedules(flight.id)
  if (updated && isScheduleModalOpen.value && scheduleFlight.value?.id === updated.id) {
    scheduleFlight.value = updated
  }
}

const handleCloseSchedulesModal = () => {
  if (isScheduleSubmitting.value) return

  isScheduleModalOpen.value = false
  scheduleFlight.value = null
  scheduleToDelete.value = null
  isScheduleDeleteModalOpen.value = false
  clearScheduleError()
}

const handleAddSchedule = async (payload: { date: string }) => {
  if (!isAdmin.value || !scheduleFlight.value || isScheduleSubmitting.value) return

  const updated = await createSchedule(scheduleFlight.value.id, payload)
  if (updated) {
    scheduleFlight.value = updated
    showSuccess(t('flights.scheduleCreateSuccess'))
  }
}

const handleUpdateSchedule = async (payload: { scheduleId: string; date: string }) => {
  if (!isAdmin.value || !scheduleFlight.value || isScheduleSubmitting.value) return

  const updated = await updateSchedule(
    scheduleFlight.value.id,
    payload.scheduleId,
    { date: payload.date }
  )
  if (updated) {
    scheduleFlight.value = updated
    showSuccess(t('flights.scheduleUpdateSuccess'))
  }
}

const handleOpenScheduleDeleteModal = (schedule: FlightSchedule) => {
  if (!isAdmin.value || isScheduleSubmitting.value || isScheduleDeleting.value) return

  clearScheduleError()
  scheduleToDelete.value = schedule
  isScheduleDeleteModalOpen.value = true
}

const handleCloseScheduleDeleteModal = () => {
  if (isScheduleDeleting.value) return

  isScheduleDeleteModalOpen.value = false
  scheduleToDelete.value = null
  clearScheduleError()
}

const scheduleDeleteItemTitle = computed(() => {
  if (!scheduleToDelete.value) return ''
  return formatFlightDate(scheduleToDelete.value.date, currentLanguage.value)
})

const scheduleDeleteItemSubtitle = computed(() => {
  if (!scheduleFlight.value) return ''
  return flightRouteLabel(scheduleFlight.value)
})

const handleConfirmDeleteSchedule = async () => {
  if (
    !isAdmin.value ||
    !scheduleFlight.value ||
    !scheduleToDelete.value ||
    isScheduleDeleting.value
  ) {
    return
  }

  const updated = await deleteSchedule(scheduleFlight.value.id, scheduleToDelete.value.id)
  if (updated) {
    scheduleFlight.value = updated
    isScheduleDeleteModalOpen.value = false
    scheduleToDelete.value = null
    showSuccess(t('flights.scheduleDeleteSuccess'))
  }
}

onMounted(() => {
  fetchCountries()
  fetchFlights()
})
</script>
