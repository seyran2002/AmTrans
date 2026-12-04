<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useI18n } from '~/composables/useI18n'
import { useOffices } from '~/composables/useOffices'
import { paymentService, type CashDeskPaymentItem, type CashDeskOperator, type CashDeskOffice } from '~/services/payment.service'
import { formatCurrencyAmount } from '~/utils/currency'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSelect, { type SelectOption } from '~/components/ui/BaseSelect.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import EmptyState from '~/components/ui/EmptyState.vue'

definePageMeta({
  middleware: ['auth', 'admin-or-operator'],
  layout: 'dashboard'
})

const { user } = useAuth()
const { t, currentLanguage } = useI18n()
const { offices, isLoading: isOfficesLoading, fetchOffices } = useOffices()

const isAdmin = computed<boolean>(() => user.value?.role?.toUpperCase() === 'ADMIN')
const isOperator = computed<boolean>(() => user.value?.role?.toUpperCase() === 'OPERATOR')
const operatorOfficeId = computed<string>(() => {
  return (user.value?.officeId || user.value?.office?.id || '').trim()
})
const hasNoAssignedOffice = computed<boolean>(() => {
  return isOperator.value && !operatorOfficeId.value
})

// ── Filters State ──────────────────────────────────────────────────────────
const fromDate = ref<string>('')
const toDate = ref<string>('')
const selectedOfficeId = ref<string>('')

// ── Data & Request State ───────────────────────────────────────────────────
const payments = ref<CashDeskPaymentItem[]>([])
const totalCount = ref<number>(0)
const isLoading = ref<boolean>(false)
const errorMessage = ref<string | null>(null)

let latestRequestId = 0
let lastFetchedKey = ''

// ── Office Dropdown Options ────────────────────────────────────────────────
const officeOptions = computed<SelectOption[]>(() => {
  const options: SelectOption[] = [
    { value: '', label: t('cashDesk.filters.allOffices') }
  ]

  for (const office of offices.value) {
    options.push({
      value: office.id,
      label: office.fullAddress || office.city || office.id
    })
  }

  return options
})

const effectiveOfficeId = computed<string>(() => {
  if (isOperator.value) return operatorOfficeId.value
  return selectedOfficeId.value.trim()
})

const hasActiveFilters = computed<boolean>(() => {
  return Boolean(fromDate.value || toDate.value || (isAdmin.value && selectedOfficeId.value))
})

// ── Totals when Office is selected ─────────────────────────────────────────
const totalRub = computed<number>(() => {
  return payments.value
    .filter(p => p.currency === 'RUB')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
})

const totalAmd = computed<number>(() => {
  return payments.value
    .filter(p => p.currency === 'AMD')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
})

// ── Formatters ─────────────────────────────────────────────────────────────
const formatOffice = (office: CashDeskOffice | null | undefined): string => {
  return office?.fullAddress || '—'
}

const formatOperator = (operator: CashDeskOperator | null | undefined): string => {
  if (!operator) return '—'
  const name = [operator.firstName, operator.lastName].filter(Boolean).join(' ')
  return name.trim() || '—'
}

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString(
    currentLanguage.value === 'en' ? 'en-US' : 'ru-RU',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }
  )
}

// ── Data Fetching ──────────────────────────────────────────────────────────
const fetchPayments = async () => {
  if (hasNoAssignedOffice.value) {
    payments.value = []
    totalCount.value = 0
    lastFetchedKey = ''
    errorMessage.value = null
    return
  }

  // Validate date range if both dates are present
  if (fromDate.value && toDate.value && fromDate.value > toDate.value) {
    errorMessage.value = t('cashDesk.errors.invalidDateRange')
    payments.value = []
    totalCount.value = 0
    return
  }

  const cleanFromDate = fromDate.value.trim() || undefined
  const cleanToDate = toDate.value.trim() || undefined
  const cleanOfficeId = effectiveOfficeId.value || undefined

  const paramsKey = JSON.stringify({ cleanFromDate, cleanToDate, cleanOfficeId })
  if (paramsKey === lastFetchedKey && !errorMessage.value) {
    return
  }

  const requestId = ++latestRequestId
  isLoading.value = true
  errorMessage.value = null

  try {
    const response = await paymentService.getCashDesk({
      fromDate: cleanFromDate,
      toDate: cleanToDate,
      officeId: cleanOfficeId
    })

    // Drop stale response
    if (requestId !== latestRequestId) return

    lastFetchedKey = paramsKey
    payments.value = response.items || []
    totalCount.value = response.total ?? (response.items?.length || 0)
  } catch (err: any) {
    if (requestId !== latestRequestId) return
    const serverMsg = err?.data?.message || err?.response?._data?.message || err?.message
    errorMessage.value = Array.isArray(serverMsg)
      ? serverMsg.join(', ')
      : (typeof serverMsg === 'string' ? serverMsg : t('cashDesk.errors.loadFailed'))
    payments.value = []
    totalCount.value = 0
  } finally {
    if (requestId === latestRequestId) {
      isLoading.value = false
    }
  }
}

const resetFilters = () => {
  fromDate.value = ''
  toDate.value = ''
  if (isAdmin.value) {
    selectedOfficeId.value = ''
  }
}

// ── Watchers & Lifecycle ───────────────────────────────────────────────────
watch([fromDate, toDate, selectedOfficeId, operatorOfficeId], () => {
  fetchPayments()
})

onMounted(async () => {
  const tasks: Promise<unknown>[] = [fetchPayments()]
  if (isAdmin.value) {
    tasks.push(fetchOffices())
  }
  await Promise.all(tasks)
})
</script>

<template>
  <div class="max-w-7xl mx-auto space-y-6 [&>.popup]:!mt-0">
    <!-- Header Section -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-extrabold text-primary tracking-tight">
          {{ t('cashDesk.title') }}
        </h1>
        <p class="text-slate-600 font-medium text-sm mt-1">
          {{ t('cashDesk.subtitle') }}
        </p>
      </div>

      <div
        v-if="!isLoading && totalCount > 0"
        class="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200/80 rounded-2xl shadow-xs text-xs font-bold text-slate-600"
      >
        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>{{ t('cashDesk.totalPayments') }} {{ totalCount }}</span>
      </div>
    </div>

    <!-- No Assigned Office Warning (OPERATOR without officeId) -->
    <div
      v-if="hasNoAssignedOffice"
      class="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-amber-50/80 border border-amber-200 text-amber-900 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4"
    >
      <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
        <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <div>
        <h3 class="text-sm sm:text-base font-bold text-amber-950 mb-0.5">
          {{ t('cashDesk.errors.noOfficeAssigned') }}
        </h3>
        <p class="text-xs text-amber-800 leading-relaxed">
          {{ t('cashDesk.errors.noOfficeAssignedHint') }}
        </p>
      </div>
    </div>

    <template v-else>
    <!-- Filters Section -->
    <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-sm space-y-4">
      <div
        class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 items-end"
        :class="isAdmin ? 'lg:grid-cols-3' : 'lg:grid-cols-2'"
      >
        <!-- 1. From Date -->
        <div>
          <BaseInput
            id="cashdesk-from-date"
            v-model="fromDate"
            type="date"
            :max="toDate || undefined"
            :label="t('cashDesk.filters.fromDate')"
            :show-optional-text="false"
          />
        </div>

        <!-- 2. To Date -->
        <div>
          <BaseInput
            id="cashdesk-to-date"
            v-model="toDate"
            type="date"
            :min="fromDate || undefined"
            :label="t('cashDesk.filters.toDate')"
            :show-optional-text="false"
          />
        </div>

        <!-- 3. Office Selector (ADMIN only) -->
        <div v-if="isAdmin">
          <BaseSelect
            id="cashdesk-office"
            v-model="selectedOfficeId"
            :label="t('cashDesk.filters.office')"
            :options="officeOptions"
            :disabled="isOfficesLoading"
          />
        </div>
      </div>

      <!-- Reset Filters Action -->
      <div
        v-if="hasActiveFilters"
        class="pt-3 border-t border-slate-100 flex items-center justify-between"
      >
        <button
          type="button"
          @click="resetFilters"
          class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>{{ t('cashDesk.filters.reset') }}</span>
        </button>
      </div>
    </div>

    <!-- Office Currency Totals (Shown when an office is active) -->
    <div
      v-if="effectiveOfficeId"
      class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 animate-fade-in"
    >
      <!-- Loading Skeleton for Totals -->
      <template v-if="isLoading">
        <div
          v-for="i in 2"
          :key="i"
          class="h-24 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-sm animate-pulse flex items-center justify-between"
        >
          <div class="space-y-2">
            <div class="h-3.5 w-24 bg-slate-200 rounded" />
            <div class="h-7 w-32 bg-slate-200 rounded-lg" />
          </div>
          <div class="w-12 h-12 rounded-2xl bg-slate-100" />
        </div>
      </template>

      <!-- Content when loaded -->
      <template v-else>
        <!-- 1. Total RUB -->
        <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm flex items-center justify-between gap-3 transition-all hover:border-slate-300">
          <div class="space-y-1">
            <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              {{ t('cashDesk.totalRub') }}
            </span>
            <div class="flex items-baseline gap-1.5">
              <span class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {{ formatCurrencyAmount(totalRub, 'RUB', false) }}
              </span>
              <span class="text-xs sm:text-sm font-extrabold text-slate-500 tracking-wide">
                RUB
              </span>
            </div>
          </div>

          <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200 shadow-2xs font-bold text-base select-none">
            ₽
          </div>
        </div>

        <!-- 2. Total AMD -->
        <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-primary/20 shadow-sm flex items-center justify-between gap-3 transition-all hover:border-primary/40 bg-gradient-to-br from-primary/[0.02] to-transparent">
          <div class="space-y-1">
            <span class="text-[11px] font-bold text-primary/80 uppercase tracking-wider block">
              {{ t('cashDesk.totalAmd') }}
            </span>
            <div class="flex items-baseline gap-1.5">
              <span class="text-2xl sm:text-3xl font-black text-primary tracking-tight">
                {{ formatCurrencyAmount(totalAmd, 'AMD', false) }}
              </span>
              <span class="text-xs sm:text-sm font-extrabold text-primary/70 tracking-wide">
                AMD
              </span>
            </div>
          </div>

          <div class="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20 shadow-2xs font-bold text-base select-none">
            ֏
          </div>
        </div>
      </template>
    </div>

    <!-- Notification / Error Banner -->
    <AlertBanner
      v-if="errorMessage"
      :message="errorMessage"
    />

    <!-- Main Table Container -->
    <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200/80 transition-all">
      <!-- Loading Skeleton State -->
      <div v-if="isLoading" class="space-y-4 py-4">
        <div class="h-10 bg-slate-100 rounded-2xl animate-pulse w-full" />
        <div class="space-y-3">
          <div v-for="i in 5" :key="i" class="h-14 bg-slate-50 rounded-2xl animate-pulse w-full" />
        </div>
      </div>

      <!-- Empty State -->
      <EmptyState
        v-else-if="payments.length === 0"
        :title="t('cashDesk.empty.title')"
        :description="t('cashDesk.empty.subtitle')"
      >
        <template #icon>
          <svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect width="20" height="12" x="2" y="6" rx="2" stroke-width="1.8" />
            <circle cx="12" cy="12" r="2" stroke-width="1.8" />
            <path d="M6 12h.01M18 12h.01" stroke-width="1.8" />
          </svg>
        </template>
      </EmptyState>

      <!-- Payments Table -->
      <div v-else class="overflow-x-auto -mx-4 sm:mx-0">
        <table class="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr class="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
              <th class="py-3.5 sm:py-4 px-4 sm:px-6 rounded-l-2xl">{{ t('cashDesk.table.office') }}</th>
              <th class="py-3.5 sm:py-4 px-4 sm:px-6">{{ t('cashDesk.table.operator') }}</th>
              <th class="py-3.5 sm:py-4 px-4 sm:px-6">{{ t('cashDesk.table.date') }}</th>
              <th class="py-3.5 sm:py-4 px-4 sm:px-6 text-right">{{ t('cashDesk.table.rub') }}</th>
              <th class="py-3.5 sm:py-4 px-4 sm:px-6 text-right rounded-r-2xl">{{ t('cashDesk.table.amd') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-sm font-medium text-slate-700">
            <tr
              v-for="payment in payments"
              :key="payment.id"
              class="hover:bg-slate-50/80 transition-colors group"
            >
              <!-- OFFICE -->
              <td class="py-3.5 sm:py-4 px-4 sm:px-6 text-slate-800 font-semibold max-w-xs truncate">
                {{ formatOffice(payment.office) }}
              </td>

              <!-- OPERATOR -->
              <td class="py-3.5 sm:py-4 px-4 sm:px-6 text-slate-600">
                {{ formatOperator(payment.operator) }}
              </td>

              <!-- DATE -->
              <td class="py-3.5 sm:py-4 px-4 sm:px-6 text-slate-500 text-xs whitespace-nowrap">
                {{ formatDate(payment.createdAt) }}
              </td>

              <!-- RUB -->
              <td class="py-3.5 sm:py-4 px-4 sm:px-6 text-right font-bold text-slate-800 whitespace-nowrap">
                <span v-if="payment.currency === 'RUB'">
                  {{ formatCurrencyAmount(payment.amount, 'RUB', false) }}
                </span>
                <span v-else class="text-slate-300 font-normal">—</span>
              </td>

              <!-- AMD -->
              <td class="py-3.5 sm:py-4 px-4 sm:px-6 text-right font-bold text-slate-900 whitespace-nowrap">
                <span v-if="payment.currency === 'AMD'">
                  {{ formatCurrencyAmount(payment.amount, 'AMD', false) }}
                </span>
                <span v-else class="text-slate-300 font-normal">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    </template>
  </div>
</template>
