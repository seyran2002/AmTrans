<template>
  <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between pb-3 border-b border-slate-100">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </div>
        <div>
          <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider">
            {{ t('manageOrders.routeInfo') }}
          </h2>
          <span class="text-xs text-slate-400 font-medium">
            {{ fromOffice?.city || '—' }} → {{ toOffice?.city || '—' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Offices Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
      <!-- ── Origin Office ────────────────────────────────────────────────── -->
      <div class="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-primary" />
            {{ t('manageOrders.originOffice') }}
          </span>
          <span class="text-xs font-bold text-primary font-mono bg-primary/10 px-2 py-0.5 rounded-md">
            {{ fromCountryName }}
          </span>
        </div>

        <div>
          <div class="text-base font-extrabold text-slate-900">
            {{ fromOffice?.city || '—' }}
          </div>
          <div class="text-xs text-slate-500 font-medium mt-0.5">
            {{ fromOffice?.province }}
          </div>
        </div>

        <div class="space-y-1.5 pt-2 border-t border-slate-200/60 text-xs">
          <!-- Full Address -->
          <div class="flex items-start gap-2 text-slate-600">
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span class="leading-relaxed font-medium">{{ fromOffice?.fullAddress || '—' }}</span>
          </div>

          <!-- Phone -->
          <div v-if="fromOffice?.phone" class="flex items-center gap-2 text-slate-600">
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <a :href="`tel:${fromOffice.phone}`" class="font-semibold text-primary hover:underline">
              {{ fromOffice.phone }}
            </a>
          </div>

          <!-- Postal Code -->
          <div v-if="fromOffice?.postalCode" class="text-[11px] text-slate-400 font-mono">
            {{ t('addresses.postalCode') }}: {{ fromOffice.postalCode }}
          </div>
        </div>
      </div>

      <!-- ── Destination Office ────────────────────────────────────────────── -->
      <div class="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200/60 space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500" />
            {{ t('manageOrders.destinationOffice') }}
          </span>
          <span class="text-xs font-bold text-emerald-700 font-mono bg-emerald-100 px-2 py-0.5 rounded-md">
            {{ toCountryName }}
          </span>
        </div>

        <div>
          <div class="text-base font-extrabold text-slate-900">
            {{ toOffice?.city || '—' }}
          </div>
          <div class="text-xs text-slate-500 font-medium mt-0.5">
            {{ toOffice?.province }}
          </div>
        </div>

        <div class="space-y-1.5 pt-2 border-t border-emerald-200/60 text-xs">
          <!-- Full Address -->
          <div class="flex items-start gap-2 text-slate-600">
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span class="leading-relaxed font-medium">{{ toOffice?.fullAddress || '—' }}</span>
          </div>

          <!-- Phone -->
          <div v-if="toOffice?.phone" class="flex items-center gap-2 text-slate-600">
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <a :href="`tel:${toOffice.phone}`" class="font-semibold text-primary hover:underline">
              {{ toOffice.phone }}
            </a>
          </div>

          <!-- Postal Code -->
          <div v-if="toOffice?.postalCode" class="text-[11px] text-slate-400 font-mono">
            {{ t('addresses.postalCode') }}: {{ toOffice.postalCode }}
          </div>
        </div>
      </div>
    </div>

    <!-- ── Departure Date (Flight Day) ─────────────────────────────────────── -->
    <div v-if="order" class="pt-4 border-t border-slate-100 space-y-3">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-blue-50 text-primary flex items-center justify-center shrink-0 border border-blue-100">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a.7.7 0 0 0-.7 1.2l5.4 3.4-3.7 3.7-2-.4a.7.7 0 0 0-.7 1.1l2.4 2.4 2.4 2.4a.7.7 0 0 0 1.1-.7l-.4-2 3.7-3.7 3.4 5.4a.7.7 0 0 0 1.2-.7z" />
            </svg>
          </div>
          <div class="min-w-0">
            <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {{ t('manageOrders.departureDate') }} ({{ t('manageOrders.flightDay') }})
            </p>
            <p class="text-sm font-extrabold text-slate-900 leading-tight">
              {{ departureDateLabel }}
            </p>
          </div>
        </div>

        <button
          v-if="canEditDepartureDate && !isEditingDate"
          type="button"
          class="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-primary/20 bg-primary/5 text-[11px] font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          @click="startEditingDate"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <span>{{ t('manageOrders.editDepartureDate') }}</span>
        </button>
      </div>

      <p v-if="dateError" class="text-[11px] font-semibold text-tertiary">
        {{ dateError }}
      </p>
      <p v-else-if="dateSuccess" class="text-[11px] font-semibold text-emerald-600">
        {{ t('manageOrders.departureDateUpdated') }}
      </p>

      <div v-if="isEditingDate" class="space-y-3">
        <FlightScheduleSelector
          v-model="editScheduleId"
          :from-office-id="order.fromOfficeId || order.fromOffice?.id || ''"
          :to-office-id="order.toOfficeId || order.toOffice?.id || ''"
          :existing-schedule-date="existingScheduleDate"
          :disabled="isSavingDate"
        />

        <div class="flex flex-wrap items-center gap-2">
          <BaseButton
            type="button"
            size="sm"
            variant="primary"
            :block="false"
            :loading="isSavingDate"
            :disabled="!hasDateChange"
            @click="saveDepartureDate"
          >
            {{ t('manageOrders.saveChanges') }}
          </BaseButton>
          <BaseButton
            type="button"
            size="sm"
            variant="ghost"
            :block="false"
            :disabled="isSavingDate"
            @click="cancelEditingDate"
          >
            {{ t('manageOrders.cancelEdit') }}
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useAuth } from '~/composables/useAuth'
import { useOrders } from '~/composables/useOrders'
import FlightScheduleSelector from '~/components/dashboard/order/FlightScheduleSelector.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import { formatDate } from '~/utils/formatDate'
import type { Order, OrderOffice } from '~/types/order'

interface Props {
  fromOffice?: OrderOffice
  toOffice?: OrderOffice
  order?: Order
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'updated', order: Order): void
}>()

const { t, currentLanguage } = useI18n()
const { user } = useAuth()
const { updateOrder, error: updateError } = useOrders()

const getCountryName = (country?: { enName?: string; hyName?: string; ruName?: string }): string => {
  if (!country) return '—'
  if (currentLanguage.value === 'hy' && country.hyName) return country.hyName
  if (currentLanguage.value === 'ru' && country.ruName) return country.ruName
  return country.enName || '—'
}

const fromCountryName = computed(() => getCountryName(props.fromOffice?.country))
const toCountryName = computed(() => getCountryName(props.toOffice?.country))

// ─── Departure date (flight day) ──────────────────────────────────────────────
const canEditDepartureDate = computed(() => {
  const role = user.value?.role?.toUpperCase()
  return role === 'ADMIN' || role === 'OPERATOR'
})

const currentScheduleId = computed(() =>
  props.order?.flightScheduleId || props.order?.flightSchedule?.id || ''
)

const existingScheduleDate = computed(() => props.order?.flightSchedule?.date || null)

const departureDateLabel = computed(() =>
  props.order?.flightSchedule?.date
    ? formatDate(props.order.flightSchedule.date)
    : t('manageOrders.notSpecified')
)

const isEditingDate = ref(false)
const editScheduleId = ref('')
const isSavingDate = ref(false)
const dateError = ref('')
const dateSuccess = ref(false)

const hasDateChange = computed(() => editScheduleId.value !== currentScheduleId.value)

const startEditingDate = () => {
  if (!canEditDepartureDate.value) return
  editScheduleId.value = currentScheduleId.value
  dateError.value = ''
  dateSuccess.value = false
  isEditingDate.value = true
}

const cancelEditingDate = () => {
  editScheduleId.value = currentScheduleId.value
  dateError.value = ''
  isEditingDate.value = false
}

const saveDepartureDate = async () => {
  if (!props.order || isSavingDate.value || !hasDateChange.value) return

  isSavingDate.value = true
  dateError.value = ''
  dateSuccess.value = false

  try {
    const updated = await updateOrder(props.order.id, {
      flightScheduleId: editScheduleId.value || null
    })

    if (!updated) {
      const serverMsg = updateError.value
      dateError.value = Array.isArray(serverMsg)
        ? serverMsg.join(', ')
        : (typeof serverMsg === 'string' && serverMsg.trim()
          ? serverMsg
          : t('manageOrders.departureDateUpdateFailed'))
      return
    }

    emit('updated', updated)
    isEditingDate.value = false
    dateSuccess.value = true
    setTimeout(() => { dateSuccess.value = false }, 2500)
  } catch (err: any) {
    const serverMsg = err?.data?.message || err?.response?._data?.message || err?.message
    dateError.value = Array.isArray(serverMsg)
      ? serverMsg.join(', ')
      : (typeof serverMsg === 'string' && serverMsg.trim()
        ? serverMsg
        : t('manageOrders.departureDateUpdateFailed'))
  } finally {
    isSavingDate.value = false
  }
}
</script>
