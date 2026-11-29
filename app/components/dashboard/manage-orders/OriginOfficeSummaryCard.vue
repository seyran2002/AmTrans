<template>
  <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-sm relative overflow-hidden transition-all duration-300">
    <!-- Top Status Accent Bar -->
    <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-primary-light to-secondary" />

    <!-- ── Card Header ──────────────────────────────────────────────────── -->
    <div class="pb-3 sm:pb-4 border-b border-slate-100 flex-wrap pt-0.5">
      <div class="flex items-center gap-2.5 sm:gap-3">
        <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20 shadow-2xs">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <div>
          <h2 class="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
            {{ t('manageOrders.originSummary.title') }}
          </h2>
          <span class="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary/80 uppercase tracking-wider">
            <span class="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            {{ t('orders.status.ORIGIN_OFFICE') }}
          </span>
        </div>
      </div>
    </div>

    <!-- ── Error State ──────────────────────────────────────────────────── -->
    <div
      v-if="errorMessage"
      class="mt-3 p-3.5 rounded-2xl bg-tertiary/10 border border-tertiary/20 text-tertiary text-xs sm:text-sm flex items-center justify-between gap-3 animate-fade-in"
    >
      <div class="flex items-center gap-2.5">
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="font-semibold">{{ errorMessage }}</span>
      </div>
      <button
        type="button"
        class="px-2.5 py-1 text-xs font-bold bg-white text-tertiary border border-tertiary/30 rounded-lg hover:bg-tertiary/5 transition-colors cursor-pointer shrink-0"
        @click="handleManualRefresh"
      >
        {{ t('common.retry') || 'Retry' }}
      </button>
    </div>

    <!-- ── Loading Skeleton ─────────────────────────────────────────────── -->
    <div v-else-if="isLoading && !summary" class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 animate-pulse pt-3">
      <div class="h-24 bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-2">
        <div class="h-3.5 w-28 bg-slate-200/70 rounded" />
        <div class="h-7 w-20 bg-slate-200/70 rounded-lg" />
      </div>
      <div class="h-24 bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-2">
        <div class="h-3.5 w-32 bg-slate-200/70 rounded" />
        <div class="h-7 w-28 bg-slate-200/70 rounded-lg" />
      </div>
    </div>

    <!-- ── Metrics Content Grid ─────────────────────────────────────────── -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-3">
      <!-- 1. Total Packages Quantity -->
      <div class="p-4 rounded-2xl bg-gradient-to-br from-primary/[0.04] to-primary/[0.01] border border-primary/15 flex items-center justify-between gap-3 shadow-2xs hover:border-primary/30 transition-colors">
        <div class="space-y-1">
          <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            {{ t('manageOrders.originSummary.totalPackages') }}
          </span>
          <div class="text-2xl sm:text-3xl font-black text-primary tracking-tight">
            {{ summary ? summary.totalPackagesQuantity.toLocaleString() : '0' }}
          </div>
        </div>

        <div class="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20 shadow-2xs">
          <!-- Packages / Box Icon -->
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
      </div>

      <!-- 2. Total Actual Weight -->
      <div class="p-4 rounded-2xl bg-gradient-to-br from-secondary/[0.05] to-secondary/[0.01] border border-secondary/20 flex items-center justify-between gap-3 shadow-2xs hover:border-secondary/35 transition-colors">
        <div class="space-y-1">
          <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            {{ t('manageOrders.originSummary.totalWeight') }}
          </span>
          <div class="flex items-baseline gap-1.5">
            <span class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {{ formattedWeight }}
            </span>
            <span class="text-xs sm:text-sm font-extrabold text-secondary tracking-wide">
              {{ t('manageOrders.originSummary.weightUnit') }}
            </span>
          </div>
        </div>

        <div class="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0 border border-secondary/25 shadow-2xs">
          <!-- Scale / Weight Icon -->
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { ordersService } from '~/services/orders.service'
import type { OriginOfficeSummary } from '~/types/order'

interface Props {
  officeId?: string | null
}

const props = defineProps<Props>()

const { t } = useI18n()

const summary = ref<OriginOfficeSummary | null>(null)
const isLoading = ref<boolean>(false)
const errorMessage = ref<string | null>(null)

const formattedWeight = computed<string>(() => {
  if (!summary.value) return '0'
  const weight = Number(summary.value.totalActualWeight)
  if (isNaN(weight) || weight <= 0) return '0'
  return weight % 1 === 0
    ? weight.toLocaleString()
    : weight.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })
})

const fetchSummary = async (targetOfficeId: string) => {
  if (!targetOfficeId) {
    summary.value = null
    return
  }

  isLoading.value = true
  errorMessage.value = null

  try {
    const data = await ordersService.getOriginOfficeSummary(targetOfficeId)
    summary.value = data
  } catch (err: any) {
    console.error('Failed to load origin office summary:', err)
    errorMessage.value = t('manageOrders.originSummary.loadError')
  } finally {
    isLoading.value = false
  }
}

const handleManualRefresh = async () => {
  if (props.officeId) {
    await fetchSummary(props.officeId)
  }
}

watch(
  () => props.officeId,
  (newOfficeId) => {
    if (newOfficeId) {
      fetchSummary(newOfficeId)
    } else {
      summary.value = null
      errorMessage.value = null
    }
  },
  { immediate: true }
)

defineExpose({
  refresh: () => {
    if (props.officeId) {
      return fetchSummary(props.officeId)
    }
  }
})
</script>
