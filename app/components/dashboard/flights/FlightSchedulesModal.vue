<template>
  <Transition name="fade-modal">
    <div
      v-if="isOpen"
      class="popup fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm !mt-0"
      @click.self="handleClose"
    >
      <div
        class="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 transform transition-all animate-scale-up flex flex-col max-h-[calc(100vh-70px)] max-h-[calc(100dvh-70px)] overflow-hidden"
        role="dialog"
        aria-modal="true"
        :aria-label="t('flights.schedulesTitle')"
      >
        <!-- Header -->
        <div class="px-4 sm:px-6 py-3 sm:py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
          <div class="min-w-0 pr-3">
            <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {{ t('flights.schedulesTitle') }}
            </h3>
            <p class="text-[11px] sm:text-xs text-slate-500 font-medium leading-normal mt-0.5 truncate">
              {{ flightRoute || t('flights.schedulesSubtitle') }}
            </p>
          </div>
          <button
            type="button"
            :disabled="isSubmitting"
            class="min-h-[36px] min-w-[36px] p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :aria-label="t('flights.close')"
            @click="handleClose"
          >
            <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Body -->
        <div class="px-4 sm:px-6 py-3.5 sm:py-4 space-y-4 flex-1 overflow-y-auto overscroll-contain">
          <div v-if="error" class="animate-fade-in">
            <AlertBanner :message="error" />
          </div>

          <!-- Add schedule -->
          <div class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 sm:p-4 space-y-2.5">
            <div class="flex items-end gap-2 sm:gap-3">
              <div class="flex-1">
                <BaseInput
                  id="newScheduleDate"
                  v-model="addDate"
                  type="date"
                  :label="t('flights.scheduleDate')"
                  :required="true"
                  :disabled="isSubmitting || isLoading"
                  :error="addError"
                />
              </div>
              <BaseButton
                type="button"
                variant="primary"
                size="md"
                :block="false"
                class="!min-h-[46px] shrink-0"
                :loading="isSubmitting"
                :disabled="isSubmitting || isLoading || !addDate"
                @click="handleAdd"
              >
                <svg v-if="!isSubmitting" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 5v14m-7-7h14" />
                </svg>
                {{ t('flights.addScheduleDate') }}
              </BaseButton>
            </div>
          </div>

          <!-- Scheduled dates -->
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-primary/90">
                {{ t('flights.scheduledDates') }}
              </h4>
              <span class="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-lg bg-primary/10 text-[11px] font-bold text-primary">
                {{ schedules.length }}
              </span>
            </div>

            <!-- Loading -->
            <div v-if="isLoading && !schedules.length" class="space-y-2">
              <div v-for="i in 3" :key="i" class="h-12 bg-slate-100 rounded-2xl animate-pulse w-full" />
            </div>

            <!-- Empty -->
            <div
              v-else-if="!schedules.length"
              class="text-center py-7 px-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60"
            >
              <div class="w-11 h-11 bg-white text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-2 border border-slate-200">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p class="text-xs sm:text-sm font-medium text-slate-500">
                {{ t('flights.noSchedules') }}
              </p>
            </div>

            <!-- List -->
            <ul v-else class="space-y-2">
              <li
                v-for="schedule in schedules"
                :key="schedule.id"
                class="rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 sm:px-4"
              >
                <!-- Edit mode -->
                <div v-if="editingId === schedule.id" class="space-y-1.5">
                  <div class="flex items-center gap-2">
                    <input
                      v-model="editingDate"
                      type="date"
                      :disabled="isSubmitting || isDeleting"
                      class="w-full px-3 py-2.5 bg-white border border-slate-300 text-slate-900 text-sm font-medium rounded-xl transition-all duration-200 outline-none shadow-sm hover:border-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:opacity-60 disabled:cursor-not-allowed"
                      @keydown.enter.prevent="handleUpdate(schedule.id)"
                      @input="editError = ''"
                    >
                    <button
                      type="button"
                      :disabled="isSubmitting || isDeleting || !editingDate"
                      class="min-h-[38px] min-w-[38px] p-2 rounded-xl text-white bg-primary hover:bg-primary-dark transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
                      :title="t('flights.saveSchedule')"
                      :aria-label="t('flights.saveSchedule')"
                      @click="handleUpdate(schedule.id)"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="m5 13 4 4L19 7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      :disabled="isSubmitting || isDeleting"
                      class="min-h-[38px] min-w-[38px] p-2 rounded-xl text-slate-500 bg-white border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
                      :title="t('flights.cancel')"
                      :aria-label="t('flights.cancel')"
                      @click="cancelEdit"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <p v-if="editError" class="text-xs font-semibold text-tertiary flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    {{ editError }}
                  </p>
                </div>

                <!-- Display mode -->
                <div v-else class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </span>
                    <span class="text-sm font-bold text-slate-800 truncate">
                      {{ formatDate(schedule.date) }}
                    </span>
                  </div>

                  <div class="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      :disabled="isSubmitting || isDeleting || editingId !== null"
                      class="p-2 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      :title="t('flights.editSchedule')"
                      :aria-label="t('flights.editSchedule')"
                      @click="startEdit(schedule.id, schedule.date)"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      :disabled="isSubmitting || isDeleting || editingId !== null"
                      class="p-2 text-slate-500 hover:text-tertiary hover:bg-red-50 rounded-xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      :title="t('flights.deleteSchedule')"
                      :aria-label="t('flights.deleteSchedule')"
                      @click="$emit('delete', schedule)"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-4 sm:px-6 py-3 sm:py-3.5 border-t border-slate-100 flex items-center justify-end gap-2.5 sm:gap-3 shrink-0 bg-slate-50/70">
          <BaseButton
            type="button"
            variant="outline"
            size="md"
            :block="false"
            :disabled="isSubmitting"
            @click="handleClose"
          >
            {{ t('flights.close') }}
          </BaseButton>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import { useI18n } from '~/composables/useI18n'
import {
  getFlightCityLabel,
  getFlightCountryLabel,
  sortFlightSchedules,
  toDateOnly
} from '~/utils/flight'
import { formatDate } from '~/utils/formatDate'
import type { Flight, FlightSchedule } from '~/types/flight'

const props = withDefaults(
  defineProps<{
    isOpen: boolean
    flight?: Flight | null
    isLoading?: boolean
    isSubmitting?: boolean
    isDeleting?: boolean
    error?: string | null
  }>(),
  {
    flight: null,
    isLoading: false,
    isSubmitting: false,
    isDeleting: false,
    error: null
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'add', payload: { date: string }): void
  (e: 'update', payload: { scheduleId: string; date: string }): void
  (e: 'delete', schedule: FlightSchedule): void
}>()

const { t, currentLanguage } = useI18n()

const addDate = ref('')
const addError = ref('')
const editingId = ref<string | null>(null)
const editingDate = ref('')
const editError = ref('')

const schedules = computed<FlightSchedule[]>(() =>
  sortFlightSchedules(props.flight?.schedules ?? [])
)

const flightRoute = computed<string>(() => {
  const flight = props.flight
  if (!flight) return ''

  const allCities = t('flights.allCities')
  const fromCountry = getFlightCountryLabel(
    flight.fromCountryId,
    flight.fromCountry,
    [],
    currentLanguage.value
  )
  const toCountry = getFlightCountryLabel(
    flight.toCountryId,
    flight.toCountry,
    [],
    currentLanguage.value
  )
  const fromCity = getFlightCityLabel(flight.fromCity, allCities)
  const toCity = getFlightCityLabel(flight.toCity, allCities)

  return `${fromCountry} (${fromCity}) → ${toCountry} (${toCity})`
})

const resetState = () => {
  addDate.value = ''
  addError.value = ''
  editingId.value = null
  editingDate.value = ''
  editError.value = ''
}

watch(
  () => [props.isOpen, props.flight?.id],
  ([open]) => {
    if (open) resetState()
  },
  { immediate: true }
)

watch(addDate, () => {
  addError.value = ''
})

const isDuplicate = (date: string, excludeId?: string): boolean =>
  schedules.value.some(schedule => schedule.date === date && schedule.id !== excludeId)

const handleAdd = () => {
  if (props.isSubmitting) return

  const date = toDateOnly(addDate.value)
  if (!date) {
    addError.value = t('flights.errScheduleDateRequired')
    return
  }

  if (isDuplicate(date)) {
    addError.value = t('flights.duplicateScheduleDate')
    return
  }

  addError.value = ''
  addDate.value = ''
  emit('add', { date })
}

const startEdit = (scheduleId: string, date: string) => {
  if (props.isSubmitting || props.isDeleting) return
  editingId.value = scheduleId
  editingDate.value = date
  editError.value = ''
}

const cancelEdit = () => {
  editingId.value = null
  editingDate.value = ''
  editError.value = ''
}

const handleUpdate = (scheduleId: string) => {
  if (props.isSubmitting) return

  const date = toDateOnly(editingDate.value)
  if (!date) {
    editError.value = t('flights.errScheduleDateRequired')
    return
  }

  if (isDuplicate(date, scheduleId)) {
    editError.value = t('flights.duplicateScheduleDate')
    return
  }

  const schedule = schedules.value.find(item => item.id === scheduleId)
  if (schedule && schedule.date === date) {
    cancelEdit()
    return
  }

  editError.value = ''
  cancelEdit()
  emit('update', { scheduleId, date })
}

const handleClose = () => {
  if (props.isSubmitting) return
  emit('close')
}
</script>

<style scoped>
.fade-modal-enter-active,
.fade-modal-leave-active {
  transition: opacity 0.25s ease;
}

.fade-modal-enter-from,
.fade-modal-leave-to {
  opacity: 0;
}

@keyframes scaleUp {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.animate-scale-up {
  animation: scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
