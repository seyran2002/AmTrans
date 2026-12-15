<template>
  <div class="p-3 sm:p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl sm:rounded-2xl space-y-2.5">
    <!-- Header -->
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <p class="text-xs font-bold uppercase tracking-wider text-primary/90">
          {{ t('orders.flightSchedule') }}
          <span class="text-slate-400 normal-case font-normal text-[11px] ml-1">
            ({{ t('orders.flightScheduleOptional') }})
          </span>
        </p>
        <p class="text-[11px] text-slate-500 mt-0.5">
          {{ t('orders.flightScheduleHint') }}
        </p>
      </div>

      <button
        v-if="modelValue && hasRoute"
        type="button"
        :disabled="disabled"
        class="shrink-0 text-[11px] font-bold text-primary hover:text-primary-dark underline underline-offset-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        @click="clearSelection"
      >
        {{ t('orders.flightScheduleClear') }}
      </button>
    </div>

    <!-- Route not selected yet -->
    <p
      v-if="!hasRoute"
      class="rounded-xl border border-dashed border-slate-200 bg-white px-3 py-2.5 text-center text-xs font-medium text-slate-500"
    >
      {{ t('orders.flightScheduleSelectRoute') }}
    </p>

    <!-- Loading -->
    <div v-else-if="isLoading" class="space-y-2">
      <div class="h-10 w-full bg-slate-100 rounded-xl animate-pulse" />
      <div class="flex flex-wrap gap-2">
        <div v-for="i in 3" :key="i" class="h-10 w-28 bg-slate-100 rounded-xl animate-pulse" />
      </div>
    </div>

    <!-- Error -->
    <div
      v-else-if="loadError"
      class="flex items-start justify-between gap-2 rounded-xl border border-tertiary/30 bg-red-50/60 px-3 py-2.5"
    >
      <p class="text-xs font-semibold text-tertiary">{{ loadError }}</p>
      <button
        type="button"
        :disabled="disabled"
        class="shrink-0 text-[11px] font-bold text-tertiary underline underline-offset-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary rounded"
        @click="retry"
      >
        {{ t('orders.flightScheduleRetry') }}
      </button>
    </div>

    <template v-else>
      <!-- Matching flight route -->
      <div
        v-if="flight"
        class="flex items-center gap-2 rounded-xl border border-primary/15 bg-white px-3 py-2"
      >
        <span class="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a.7.7 0 0 0-.7 1.2l5.4 3.4-3.7 3.7-2-.4a.7.7 0 0 0-.7 1.1l2.4 2.4 2.4 2.4a.7.7 0 0 0 1.1-.7l-.4-2 3.7-3.7 3.4 5.4a.7.7 0 0 0 1.2-.7z" />
          </svg>
        </span>
        <p class="text-xs sm:text-sm font-semibold text-slate-800 truncate">
          {{ routeLabel }}
        </p>
      </div>

      <!-- Existing assignment whose date is already in the past -->
      <div
        v-if="isPastAssignment"
        class="flex items-start gap-2 rounded-xl border border-amber-200/90 bg-amber-50/80 px-3 py-2.5"
      >
        <span class="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </span>
        <div class="min-w-0">
          <p class="text-[11px] font-bold uppercase tracking-wide text-amber-800">
            {{ t('orders.flightScheduleCurrent') }}
          </p>
          <p class="text-sm font-bold text-amber-900">
            {{ formatDate(selectedDate) }}
          </p>
          <p class="text-[11px] text-amber-700 mt-0.5">
            {{ t('orders.flightSchedulePastHint') }}
          </p>
        </div>
      </div>

      <!-- No matching flight -->
      <p
        v-else-if="!flight"
        class="rounded-xl border border-dashed border-slate-200 bg-white px-3 py-2.5 text-center text-xs font-medium text-slate-500"
      >
        {{ t('orders.flightScheduleNoFlight') }}
      </p>

      <!-- Available dates -->
      <div v-if="flight" class="space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <p class="text-[11px] font-bold uppercase tracking-wide text-slate-600">
            {{ t('orders.flightScheduleAvailable') }}
          </p>
          <span
            v-if="availableSchedules.length"
            class="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-600"
          >
            {{ availableSchedules.length }}
          </span>
        </div>

        <div v-if="availableSchedules.length" class="flex flex-wrap gap-2">
          <button
            v-for="schedule in availableSchedules"
            :key="schedule.id"
            type="button"
            :disabled="disabled"
            :aria-pressed="modelValue === schedule.id"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :class="
              modelValue === schedule.id
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-primary/50 hover:text-primary'
            "
            @click="selectSchedule(schedule.id)"
          >
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {{ formatDate(schedule.date) }}
          </button>
        </div>

        <p
          v-else
          class="rounded-xl border border-dashed border-slate-200 bg-white px-3 py-2.5 text-center text-xs font-medium text-slate-500"
        >
          {{ t('orders.flightScheduleNoDates') }}
        </p>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { flightService } from '~/services/flights.service'
import {
  getFlightCityLabel,
  getFlightCountryLabel,
  getTodayDateOnly,
  sortFlightSchedules,
  toDateOnly
} from '~/utils/flight'
import { formatDate } from '~/utils/formatDate'
import type { Flight } from '~/types/flight'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    fromOfficeId?: string
    toOfficeId?: string
    existingScheduleDate?: string | null
    disabled?: boolean
  }>(),
  {
    modelValue: '',
    fromOfficeId: '',
    toOfficeId: '',
    existingScheduleDate: null,
    disabled: false
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const { t, currentLanguage } = useI18n()

const flight = ref<Flight | null>(null)
const isLoading = ref(false)
const loadError = ref<string | null>(null)

/** Business timezone used to decide which dates are still selectable. */
const today = getTodayDateOnly('Asia/Yerevan')

const officeRouteKey = computed(() => {
  const from = props.fromOfficeId?.trim()
  const to = props.toOfficeId?.trim()
  if (!from || !to || from === to) return ''
  return `${from}->${to}`
})

const hasRoute = computed(() => Boolean(officeRouteKey.value))

const allSchedules = computed(() => sortFlightSchedules(flight.value?.schedules ?? []))

/** Past dates are never offered; date-only string comparison avoids timezone shifts. */
const availableSchedules = computed(() =>
  allSchedules.value.filter(schedule => schedule.date >= today)
)

const selectedDate = computed<string | null>(() => {
  if (!props.modelValue) return null

  const match = allSchedules.value.find(schedule => schedule.id === props.modelValue)
  if (match) return match.date

  return toDateOnly(props.existingScheduleDate)
})

const isPastAssignment = computed(() =>
  Boolean(props.modelValue && selectedDate.value && selectedDate.value < today)
)

const routeLabel = computed(() => {
  const current = flight.value
  if (!current) return ''

  const allCities = t('flights.allCities')
  const fromCountry = getFlightCountryLabel(
    current.fromCountryId,
    current.fromCountry,
    [],
    currentLanguage.value
  )
  const toCountry = getFlightCountryLabel(
    current.toCountryId,
    current.toCountry,
    [],
    currentLanguage.value
  )
  const fromCity = getFlightCityLabel(current.fromCity, allCities)
  const toCity = getFlightCityLabel(current.toCity, allCities)

  return `${fromCountry} (${fromCity}) → ${toCountry} (${toCity})`
})

let latestRequestId = 0
let previousRouteKey = ''

const stopLoading = () => {
  latestRequestId++
  isLoading.value = false
}

const clearFlight = () => {
  stopLoading()
  flight.value = null
  loadError.value = null
}

const loadFlight = async (routeKey: string) => {
  const fromId = props.fromOfficeId?.trim()
  const toId = props.toOfficeId?.trim()
  if (!fromId || !toId) return

  const requestId = ++latestRequestId
  isLoading.value = true
  loadError.value = null
  flight.value = null

  try {
    const result = await flightService.getByOffices(fromId, toId)
    if (requestId !== latestRequestId || routeKey !== officeRouteKey.value) return
    flight.value = result
  } catch {
    if (requestId !== latestRequestId || routeKey !== officeRouteKey.value) return
    flight.value = null
    loadError.value = t('orders.flightScheduleError')
  } finally {
    if (requestId === latestRequestId) {
      isLoading.value = false
    }
  }
}

watch(
  officeRouteKey,
  routeKey => {
    if (!routeKey) {
      // Keep `previousRouteKey` so returning to a valid route still counts as a
      // route change and invalidates a schedule chosen for the old route.
      clearFlight()
      return
    }

    const routeChanged = Boolean(previousRouteKey) && routeKey !== previousRouteKey

    // A new route invalidates the previous selection, but the initial hydration
    // (edit mode) must keep the order's existing schedule assignment.
    if (routeChanged && props.modelValue) {
      emit('update:modelValue', '')
    }

    if (routeKey === previousRouteKey && flight.value) {
      return
    }

    previousRouteKey = routeKey
    void loadFlight(routeKey)
  },
  { immediate: true }
)

const selectSchedule = (scheduleId: string) => {
  if (props.disabled || isLoading.value) return
  if (scheduleId === props.modelValue) return

  emit('update:modelValue', scheduleId)
}

const clearSelection = () => {
  if (props.disabled || !props.modelValue) return

  emit('update:modelValue', '')
}

const retry = () => {
  const routeKey = officeRouteKey.value
  if (!routeKey) return

  previousRouteKey = routeKey
  void loadFlight(routeKey)
}
</script>
