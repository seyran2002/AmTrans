<template>
  <Transition name="fade-modal">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[60] flex items-center justify-center !mt-0 p-2 sm:p-4 bg-slate-950/60 backdrop-blur-sm"
      @click.self="handleClose"
    >
      <div
        class="bg-white rounded-2xl sm:rounded-3xl w-[95vw] h-[90vh] shadow-2xl border border-slate-100 transform transition-all animate-scale-up flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        :aria-label="t('drivers.ordersModal.title')"
      >
        <!-- Modal Header -->
        <div class="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 flex items-start justify-between gap-4 shrink-0 bg-white">
          <div class="min-w-0">
            <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {{ t('drivers.ordersModal.title') }}
            </h3>
            <div v-if="displayDriver" class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600 font-medium">
              <span class="font-semibold text-slate-900">{{ driverFullName }}</span>
              <span v-if="displayDriver.phone" class="inline-flex items-center gap-1 text-slate-600">
                <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>{{ displayDriver.phone }}</span>
              </span>
            </div>
          </div>

          <div class="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              v-if="!isLoading && !error && orders.length > 0"
              type="button"
              @click="handleExportExcel"
              :disabled="isExportingExcel"
              class="inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-emerald-400"
              :title="t('manifest.exportExcel')"
            >
              <svg
                v-if="isExportingExcel"
                class="animate-spin w-4 h-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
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
              type="button"
              @click="handleClose"
              class="min-h-[36px] min-w-[36px] p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0"
              :aria-label="t('drivers.ordersModal.close')"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Scrollable Body -->
        <div class="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 bg-white">
          <!-- Loading State -->
          <div v-if="isLoading" class="h-full min-h-[240px] flex flex-col items-center justify-center gap-3 text-slate-600">
            <svg class="w-8 h-8 animate-spin text-primary" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p class="text-sm font-medium">{{ t('drivers.ordersModal.loading') }}</p>
          </div>

          <!-- Error State -->
          <div v-else-if="error" class="max-w-xl mx-auto py-8">
            <AlertBanner :message="error" />
          </div>

          <!-- Empty State -->
          <div
            v-else-if="orders.length === 0"
            class="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-4 max-w-md mx-auto"
          >
            <div class="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3 border border-slate-200">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h4 class="text-base font-bold text-slate-900 mb-1">
              {{ t('drivers.ordersModal.emptyTitle') }}
            </h4>
            <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {{ t('drivers.ordersModal.emptySubtitle') }}
            </p>
          </div>

          <!-- Orders Table -->
          <div v-else class="overflow-x-auto bg-white">
            <table ref="tableRef" class="w-full min-w-[900px] border-collapse bg-white text-xs text-black">
              <thead>
                <tr class="bg-white">
                  <th class="border border-black px-2 py-1.5 text-center font-bold whitespace-nowrap w-10">
                    {{ t('drivers.ordersModal.colIndex') }}
                  </th>
                  <th class="border border-black px-2.5 py-1.5 text-left font-bold whitespace-nowrap">
                    {{ t('drivers.ordersModal.colWaybill') }}
                  </th>
                  <th class="border border-black px-2.5 py-1.5 text-left font-bold whitespace-nowrap">
                    {{ t('drivers.ordersModal.colRecipient') }}
                  </th>
                  <th class="border border-black px-2.5 py-1.5 text-left font-bold whitespace-nowrap">
                    {{ t('drivers.ordersModal.colFromOffice') }}
                  </th>
                  <th class="border border-black px-2.5 py-1.5 text-left font-bold whitespace-nowrap">
                    {{ t('drivers.ordersModal.colToOffice') }}
                  </th>
                  <th class="border border-black px-2 py-1.5 text-center font-bold whitespace-nowrap w-16">
                    {{ t('drivers.ordersModal.colQty') }}
                  </th>
                  <th class="border border-black px-2.5 py-1.5 text-right font-bold whitespace-nowrap w-24">
                    {{ t('drivers.ordersModal.colWeight') }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(order, index) in orders"
                  :key="order.trackingNumber"
                  class="bg-white"
                >
                  <!-- N -->
                  <td class="border border-black px-2 py-1.5 text-center align-top font-medium">
                    {{ index + 1 }}
                  </td>

                  <!-- Waybill No. -->
                  <td class="border border-black px-2.5 py-1.5 align-top font-semibold whitespace-nowrap">
                    {{ order.trackingNumber }}
                  </td>

                  <!-- Recipient -->
                  <td class="border border-black px-2.5 py-1.5 align-top">
                    <div class="font-medium leading-snug">
                      {{ order.receiver.fullName || '—' }}
                    </div>
                    <div v-if="order.receiver.phone" class="text-[11px] leading-snug mt-0.5">
                      {{ order.receiver.phone }}
                    </div>
                  </td>

                  <!-- From office -->
                  <td class="border border-black px-2.5 py-1.5 align-top">
                    <div class="leading-snug">
                      {{ order.fromOffice.fullAddress || '—' }}
                    </div>
                    <div v-if="order.fromOffice.phone" class="text-[11px] leading-snug mt-0.5">
                      {{ order.fromOffice.phone }}
                    </div>
                  </td>

                  <!-- To office -->
                  <td class="border border-black px-2.5 py-1.5 align-top">
                    <div class="leading-snug">
                      {{ order.toOffice.fullAddress || '—' }}
                    </div>
                    <div v-if="order.toOffice.phone" class="text-[11px] leading-snug mt-0.5">
                      {{ order.toOffice.phone }}
                    </div>
                  </td>

                  <!-- Qty -->
                  <td class="border border-black px-2 py-1.5 text-center align-top font-medium whitespace-nowrap">
                    {{ order.qty }}
                  </td>

                  <!-- Weight, kg -->
                  <td class="border border-black px-2.5 py-1.5 text-right align-top font-medium whitespace-nowrap">
                    {{ order.totalWeight }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="px-4 sm:px-6 py-3 border-t border-slate-200 bg-slate-50/70 flex items-center justify-end shrink-0">
          <BaseButton
            type="button"
            variant="outline"
            size="sm"
            :block="false"
            @click="handleClose"
          >
            {{ t('drivers.ordersModal.close') }}
          </BaseButton>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import { useI18n } from '~/composables/useI18n'
import type { Driver, DriverOrdersPrintResponse } from '~/types/driver'

const props = defineProps<{
  isOpen: boolean
  driver?: Driver | null
  ordersData?: DriverOrdersPrintResponse | null
  isLoading?: boolean
  error?: string | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { t } = useI18n()

const displayDriver = computed(() => props.ordersData?.driver ?? props.driver ?? null)

const driverFullName = computed(() => {
  if (!displayDriver.value) return ''
  return [displayDriver.value.name, displayDriver.value.surname]
    .map(part => part?.trim())
    .filter(Boolean)
    .join(' ')
})

const orders = computed(() => props.ordersData?.orders ?? [])

const tableRef = ref<HTMLTableElement | null>(null)
const isExportingExcel = ref(false)

const buildExcelFilename = () => {
  const dateStr = new Date().toISOString().slice(0, 10)
  const safeName = driverFullName.value
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, '-')
    .replace(/^-+|-+$/g, '')
  return safeName
    ? `driver-orders-${safeName}-${dateStr}.xlsx`
    : `driver-orders-${dateStr}.xlsx`
}

const handleExportExcel = async () => {
  if (!tableRef.value || isExportingExcel.value) return
  isExportingExcel.value = true

  try {
    const XLSX = await import('xlsx')
    const clonedTable = tableRef.value.cloneNode(true) as HTMLTableElement

    clonedTable.querySelectorAll('tbody td').forEach((cell) => {
      const divs = cell.querySelectorAll('div')
      if (divs.length > 0) {
        const lines = Array.from(divs)
          .map((d) => (d.textContent || '').trim())
          .filter(Boolean)
        cell.textContent = lines.join('\n')
      }
    })

    const wb = XLSX.utils.table_to_book(clonedTable, {
      sheet: 'Driver Orders',
      raw: true
    })

    const ws = wb.Sheets['Driver Orders']
    if (ws) {
      const cols = [
        { wch: 6 },
        { wch: 18 },
        { wch: 28 },
        { wch: 36 },
        { wch: 36 },
        { wch: 10 },
        { wch: 14 }
      ]
      ws['!cols'] = cols

      if (ws['!ref']) {
        const range = XLSX.utils.decode_range(ws['!ref'])
        const rowHeights = Array.from({ length: range.e.r + 1 }, (_, r) => ({
          hpt: r === 0 ? 24 : 20
        }))

        const estimateLines = (text: string, colWidth: number): number => {
          return text.split('\n').reduce((sum, line) => {
            const len = line.trim().length
            return sum + Math.max(1, Math.ceil(len / Math.max(colWidth - 2, 8)))
          }, 0)
        }

        for (let r = 0; r <= range.e.r; r++) {
          for (let c = 0; c <= range.e.c; c++) {
            const addr = XLSX.utils.encode_cell({ r, c })
            const cell = ws[addr]
            if (!cell || cell.v === undefined || cell.v === null) continue

            const lines = estimateLines(String(cell.v), cols[c]?.wch ?? 15)
            const requiredHeight = Math.max(20, lines * 15 + 6)
            if (requiredHeight > rowHeights[r].hpt) {
              rowHeights[r].hpt = requiredHeight
            }
          }
        }

        ws['!rows'] = rowHeights
      }
    }

    XLSX.writeFile(wb, buildExcelFilename())
  } catch (err) {
    console.error('Failed to export driver orders to Excel:', err)
  } finally {
    isExportingExcel.value = false
  }
}

const handleClose = () => {
  emit('close')
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.isOpen) {
    handleClose()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>
