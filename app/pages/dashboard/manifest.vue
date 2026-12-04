<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '~/composables/useI18n'
import { useManifestApi } from '~/composables/useManifestApi'
import type { ManifestCountryInfo, ManifestResponse, ManifestWaybill } from '~/types/manifest'
import ManifestSheetTable from '~/components/ManifestSheetTable.vue'
import BaseSelect, { type SelectOption } from '~/components/ui/BaseSelect.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import EmptyState from '~/components/ui/EmptyState.vue'

definePageMeta({
  middleware: ['auth', 'admin'],
  layout: 'dashboard'
})

const route = useRoute()
const router = useRouter()
const { t, currentLanguage } = useI18n()
const { getCountries, getManifest } = useManifestApi()

// ── Filter Persistence & State ─────────────────────────────────────────────
const STORAGE_KEY = 'amtrans_manifest_filters'

const getInitialFilter = (key: 'from' | 'to' | 'q'): string => {
  const fromQuery = route.query[key]
  if (typeof fromQuery === 'string' && fromQuery) {
    return fromQuery
  }
  if (import.meta.client) {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && typeof parsed[key] === 'string') {
          return parsed[key]
        }
      }
    } catch {}
  }
  return ''
}

const countries = ref<ManifestCountryInfo[]>([])
const isCountriesLoading = ref<boolean>(false)
const countriesError = ref<string | null>(null)

const fromCountryId = ref<string>(getInitialFilter('from'))
const toCountryId = ref<string>(getInitialFilter('to'))

const manifest = ref<ManifestResponse | null>(null)
const isLoading = ref<boolean>(false)
const errorMessage = ref<string | null>(null)

const searchQuery = ref<string>(getInitialFilter('q'))

const saveFilters = () => {
  if (import.meta.client) {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          from: fromCountryId.value,
          to: toCountryId.value,
          q: searchQuery.value
        })
      )
    } catch {}
  }
}

const syncQueryToUrl = () => {
  const query: Record<string, string> = {}
  if (fromCountryId.value) query.from = fromCountryId.value
  if (toCountryId.value) query.to = toCountryId.value
  if (searchQuery.value.trim()) query.q = searchQuery.value.trim()

  const current = route.query
  if (
    current.from !== (query.from || undefined) ||
    current.to !== (query.to || undefined) ||
    current.q !== (query.q || undefined)
  ) {
    router.replace({ query })
  }
}

// ── Country Dropdown Options ───────────────────────────────────────────────
const getCountryLabel = (country: ManifestCountryInfo): string => {
  const lang = currentLanguage.value || 'hy'
  const countryName = lang === 'ru'
    ? country.ruName || country.enName || country.hyName
    : lang === 'en'
    ? country.enName || country.hyName || country.ruName
    : country.hyName || country.enName || country.ruName

  return countryName || country.id
}

const originOptions = computed<SelectOption[]>(() => {
  return countries.value.map(c => ({
    value: c.id,
    label: getCountryLabel(c)
  }))
})

const destinationOptions = computed<SelectOption[]>(() => {
  return countries.value.map(c => ({
    value: c.id,
    label: getCountryLabel(c)
  }))
})

// ── Swap Countries ─────────────────────────────────────────────────────────
const swapCountries = () => {
  const temp = fromCountryId.value
  fromCountryId.value = toCountryId.value
  toCountryId.value = temp
}

// ── Fetch Countries ────────────────────────────────────────────────────────
const fetchCountries = async () => {
  isCountriesLoading.value = true
  countriesError.value = null
  try {
    const list = await getCountries()
    countries.value = list || []

    // If initial/restored route selections exist, sync query and fetch manifest
    if (fromCountryId.value && toCountryId.value && fromCountryId.value !== toCountryId.value) {
      syncQueryToUrl()
      if (!manifest.value && !isLoading.value) {
        await fetchManifest()
      }
    }
  } catch (err: any) {
    countriesError.value = err?.data?.message || err?.message || t('manifest.errorLoadingCountries')
  } finally {
    isCountriesLoading.value = false
  }
}

// ── Fetch Manifest ─────────────────────────────────────────────────────────
const fetchManifest = async () => {
  if (!fromCountryId.value || !toCountryId.value) return
  if (fromCountryId.value === toCountryId.value) {
    errorMessage.value = t('manifest.sameCountryError')
    manifest.value = null
    return
  }

  isLoading.value = true
  errorMessage.value = null

  try {
    const res = await getManifest(fromCountryId.value, toCountryId.value)
    manifest.value = res
  } catch (err: any) {
    manifest.value = null
    const status = err?.status || err?.response?.status || err?.statusCode
    if (status === 401) {
      errorMessage.value = t('manifest.errorUnauthorized')
    } else if (status === 403) {
      errorMessage.value = t('manifest.errorForbidden')
    } else if (status === 404) {
      errorMessage.value = t('manifest.errorNotFound')
    } else if (status === 400) {
      errorMessage.value = err?.data?.message || t('manifest.errorBadRequest')
    } else {
      errorMessage.value = err?.data?.message || err?.message || t('manifest.errorLoadingManifest')
    }
  } finally {
    isLoading.value = false
  }
}

// Watch route selector changes to auto-fetch & sync
watch([fromCountryId, toCountryId], ([newFrom, newTo]) => {
  saveFilters()
  syncQueryToUrl()
  if (newFrom && newTo && newFrom !== newTo) {
    fetchManifest()
  } else if (!newFrom || !newTo) {
    manifest.value = null
    errorMessage.value = null
  }
})

// Watch search query changes to sync and save
watch(searchQuery, () => {
  saveFilters()
  syncQueryToUrl()
})

// Watch route.query changes from external navigation (language switch, history)
watch(
  () => route.query,
  (newQuery) => {
    const qFrom = typeof newQuery.from === 'string' ? newQuery.from : ''
    const qTo = typeof newQuery.to === 'string' ? newQuery.to : ''
    const qSearch = typeof newQuery.q === 'string' ? newQuery.q : ''

    if (qFrom && qFrom !== fromCountryId.value) fromCountryId.value = qFrom
    if (qTo && qTo !== toCountryId.value) toCountryId.value = qTo
    if (qSearch !== searchQuery.value) searchQuery.value = qSearch
  }
)

// ── Client-side Filtered Waybills ──────────────────────────────────────────
const filteredWaybills = computed<ManifestWaybill[]>(() => {
  if (!manifest.value?.waybills) return []
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return manifest.value.waybills

  return manifest.value.waybills.filter(wb => {
    // 1. Waybill / tracking number
    if (wb.waybillNumber?.toLowerCase().includes(query)) return true

    // 2. Sender fields
    if (wb.sender?.name?.toLowerCase().includes(query)) return true
    if (wb.sender?.phoneNumber?.toLowerCase().includes(query)) return true
    if (wb.sender?.documentNumber?.toLowerCase().includes(query)) return true
    if (wb.sender?.taxpayerId?.toLowerCase().includes(query)) return true

    // 3. Recipient fields
    if (wb.recipient?.name?.toLowerCase().includes(query)) return true
    if (wb.recipient?.phoneNumber?.toLowerCase().includes(query)) return true

    // 4. Products / items
    if (wb.items?.some(it => it.name?.toLowerCase().includes(query))) return true

    return false
  })
})

// Number decimal helper for summary cards
const formatSummaryDecimal = (val: number | null | undefined): string => {
  if (val === null || val === undefined || isNaN(val)) return '0,0'
  return Number(val).toFixed(1).replace('.', ',')
}

// ── Manifest Table Ref & Export Handlers ───────────────────────────────────
const manifestTableRef = ref<InstanceType<typeof ManifestSheetTable> | null>(null)
const isDownloadingImage = ref<boolean>(false)
const isExportingExcel = ref<boolean>(false)

const handleDownloadImage = async () => {
  if (!manifestTableRef.value || isDownloadingImage.value) return
  isDownloadingImage.value = true
  try {
    await manifestTableRef.value.downloadTableAsImage()
  } catch (err) {
    console.error('Failed to download manifest image:', err)
  } finally {
    isDownloadingImage.value = false
  }
}

const handleExportExcel = async () => {
  if (!manifestTableRef.value || isExportingExcel.value) return
  isExportingExcel.value = true
  try {
    await manifestTableRef.value.downloadTableAsExcel()
  } catch (err) {
    console.error('Failed to export manifest to Excel:', err)
  } finally {
    isExportingExcel.value = false
  }
}

onMounted(() => {
  fetchCountries()
})
</script>

<template>
  <div class="max-w-7xl mx-auto space-y-6 [&>.popup]:!mt-0">
    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-xl sm:text-2xl font-extrabold text-primary tracking-tight">
            {{ t('manifest.title') }}
          </h1>
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 uppercase">
            {{ t('manifest.airportStatus') }}
          </span>
        </div>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">
          {{ t('manifest.subtitle') }}
        </p>
      </div>
    </div>

    <!-- Countries Loading or Error Alerts -->
    <AlertBanner
      v-if="countriesError"
      type="error"
      :message="countriesError"
      @retry="fetchCountries"
    />

    <!-- Route Selector & Actions Card -->
    <div class="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <!-- Origin Country -->
        <div class="lg:col-span-5">
          <BaseSelect
            id="fromCountryId"
            v-model="fromCountryId"
            :label="t('manifest.filters.originCountry')"
            :placeholder="t('manifest.filters.selectOrigin')"
            :options="originOptions"
            :disabled="isCountriesLoading || isLoading"
            required
          />
        </div>

        <!-- Swap Button -->
        <div class="lg:col-span-1 flex items-center justify-center pb-1">
          <button
            type="button"
            @click="swapCountries"
            :disabled="!fromCountryId && !toCountryId"
            class="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-primary hover:border-primary/40 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            :title="t('manifest.swapRoute')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/>
            </svg>
          </button>
        </div>

        <!-- Destination Country -->
        <div class="lg:col-span-4">
          <BaseSelect
            id="toCountryId"
            v-model="toCountryId"
            :label="t('manifest.filters.destinationCountry')"
            :placeholder="t('manifest.filters.selectDestination')"
            :options="destinationOptions"
            :disabled="isCountriesLoading || isLoading"
            required
          />
        </div>

        <!-- Generate / Refresh Button -->
        <div class="lg:col-span-2 flex items-center">
          <button
            type="button"
            @click="fetchManifest"
            :disabled="!fromCountryId || !toCountryId || isLoading"
            class="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-primary text-white font-bold text-sm rounded-2xl shadow-xs hover:bg-primary/95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <svg
              v-if="isLoading"
              class="animate-spin w-4 h-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
            </svg>
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            <span>{{ isLoading ? t('manifest.refreshing') : t('manifest.generate') }}</span>
          </button>
        </div>
      </div>

      <!-- Search Filter Bar when Manifest is loaded -->
      <div v-if="manifest" class="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div class="w-full sm:max-w-md">
          <BaseInput
            id="manifestSearch"
            v-model="searchQuery"
            :placeholder="t('manifest.searchPlaceholder')"
            class="w-full"
          >
            <template #prefix>
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </template>
          </BaseInput>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <div v-if="searchQuery.trim()" class="text-xs text-slate-500 font-medium">
            {{ t('manifest.matchingResults') }}: <span class="font-bold text-slate-800">{{ filteredWaybills.length }}</span> / {{ manifest.waybills?.length || 0 }}
          </div>

          <button
            v-if="filteredWaybills.length > 0"
            type="button"
            @click="handleExportExcel"
            :disabled="isExportingExcel"
            class="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-emerald-400"
            :title="t('manifest.exportExcel')"
          >
            <svg
              v-if="isExportingExcel"
              class="animate-spin w-4 h-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
            </svg>
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              class="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>{{ isExportingExcel ? t('manifest.exportingExcel') : t('manifest.exportExcel') }}</span>
          </button>

          <button
            v-if="filteredWaybills.length > 0"
            type="button"
            @click="handleDownloadImage"
            :disabled="isDownloadingImage"
            class="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-slate-400"
            :title="t('manifest.downloadImage')"
          >
            <svg
              v-if="isDownloadingImage"
              class="animate-spin w-4 h-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
            </svg>
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              class="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{{ isDownloadingImage ? t('manifest.downloadingImage') : t('manifest.downloadImage') }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Error Banner -->
    <AlertBanner
      v-if="errorMessage"
      type="error"
      :message="errorMessage"
      @retry="fetchManifest"
    />

    <!-- Summary Cards -->
    <div v-if="manifest" class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <!-- Waybill Count -->
      <div class="bg-white p-2.5 rounded-2xl border border-slate-200/80 p-4.5 shadow-xs flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div>
          <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider">{{ t('manifest.summary.waybillCount') }}</p>
          <p class="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">{{ manifest.summary?.waybillCount ?? 0 }}</p>
        </div>
      </div>

      <!-- Package Quantity -->
      <div class="bg-white p-2.5 rounded-2xl border border-slate-200/80 p-4.5 shadow-xs flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <div>
          <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider">{{ t('manifest.summary.totalQuantity') }}</p>
          <p class="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">{{ formatSummaryDecimal(manifest.summary?.totalQuantity) }}</p>
        </div>
      </div>

      <!-- Total Weight -->
      <div class="bg-white p-2.5 rounded-2xl border border-slate-200/80 p-4.5 shadow-xs flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
          </svg>
        </div>
        <div>
          <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider">{{ t('manifest.summary.totalWeight') }}</p>
          <p class="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
            {{ formatSummaryDecimal(manifest.summary?.totalWeightKg) }} <span class="text-xs font-semibold text-slate-500">kg</span>
          </p>
        </div>
      </div>
    </div>

    <!-- Main Content Area -->
    <!-- 1. Loading Skeleton -->
    <div v-if="isLoading" class="bg-white rounded-2xl border border-slate-200/80 p-8 flex flex-col items-center justify-center min-h-[300px]">
      <div class="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      <p class="mt-4 text-sm font-semibold text-slate-600">{{ t('manifest.loadingManifest') }}</p>
    </div>

    <!-- 2. No route selected prompt -->
    <div
      v-else-if="!fromCountryId || !toCountryId"
      class="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs"
    >
      <EmptyState
        :title="t('manifest.emptyPromptTitle')"
        :description="t('manifest.emptyPromptDesc')"
      />
    </div>

    <!-- 3. Empty Results (0 AIRPORT waybills found) -->
    <div
      v-else-if="manifest && manifest.waybills && manifest.waybills.length === 0"
      class="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs"
    >
      <EmptyState
        :title="t('manifest.noWaybillsTitle')"
        :description="t('manifest.noWaybillsDesc')"
      />
    </div>

    <!-- 4. Manifest Table Component -->
    <div v-else-if="manifest" class="bg-white border border-slate-200/80 overflow-hidden shadow-xs">
      <ManifestSheetTable
        ref="manifestTableRef"
        :manifest="manifest"
        :waybills="filteredWaybills"
      />
    </div>
  </div>
</template>
