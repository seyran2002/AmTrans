<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { ManifestResponse, ManifestWaybill } from '~/types/manifest'

interface Props {
  manifest: ManifestResponse
  waybills?: ManifestWaybill[]
}

const props = defineProps<Props>()
const { t } = useI18n()

// Toggle to display TN VED code and products price
const showTnVedAndPrice = ref(false)

// Display either passed filtered waybills or manifest.waybills
const displayWaybills = computed<ManifestWaybill[]>(() => {
  return props.waybills ?? props.manifest.waybills ?? []
})

// Helper: DD.MM.YYYY
const formatDate = (dateStr?: string | Date | null): string => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return ''
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}.${month}.${year}`
}

// Helper: Comma decimal format with 1 fractional digit (e.g. 5,2, 0,5)
const formatDecimal = (val: number | null | undefined): string => {
  if (val === null || val === undefined || isNaN(val)) return '0,0'
  return Number(val).toFixed(1).replace('.', ',')
}

// Helper: Format product price or dash
const formatProductPrice = (price?: string | number | null): string => {
  if (price === null || price === undefined) return '-'
  if (typeof price === 'string') {
    const trimmed = price.trim()
    return trimmed ? trimmed : '-'
  }
  if (typeof price === 'number') {
    return price > 0 ? String(price) : '-'
  }
  return '-'
}

// Formatted address strings
const originOfficeString = computed(() => {
  const office = props.manifest.fromOffice
  if (!office) return ''
  return [office.city, office.fullAddress, office.phone].filter(Boolean).join(', ')
})

const destinationOfficeString = computed(() => {
  const office = props.manifest.toOffice
  if (!office) return ''
  return [office.province, office.city, office.fullAddress, office.phone].filter(Boolean).join(', ')
})

// ── Image Capture / Download logic ──────────────────────────────────────────
const tableRef = ref<HTMLTableElement | null>(null)
const isCapturing = ref(false)

const downloadTableAsImage = async (customFilename?: string): Promise<boolean> => {
  if (!tableRef.value || isCapturing.value) return false
  isCapturing.value = true

  try {
    const tableEl = tableRef.value
    const { default: html2canvas } = await import('html2canvas')

    // Measure element full dimensions (including any horizontal scroll)
    const scrollWidth = tableEl.scrollWidth || tableEl.offsetWidth
    const scrollHeight = tableEl.scrollHeight || tableEl.offsetHeight

    const canvas = await html2canvas(tableEl, {
      backgroundColor: '#ffffff',
      scale: 2, // 2x resolution for crisp lines and text
      useCORS: true,
      allowTaint: true,
      logging: false,
      width: scrollWidth,
      height: scrollHeight,
      windowWidth: Math.max(document.documentElement.clientWidth, scrollWidth + 50),
      windowHeight: Math.max(document.documentElement.clientHeight, scrollHeight + 50),
      onclone: (clonedDoc) => {
        // Ensure in the cloned document that table and containers do not clip horizontally
        const clonedTable = clonedDoc.querySelector('table')
        if (clonedTable) {
          clonedTable.style.width = `${scrollWidth}px`
          clonedTable.style.minWidth = `${scrollWidth}px`
          clonedTable.style.maxWidth = 'none'
          if (clonedTable.parentElement) {
            clonedTable.parentElement.style.overflow = 'visible'
            clonedTable.parentElement.style.width = 'auto'
            clonedTable.parentElement.style.maxWidth = 'none'
          }
        }
      }
    })

    const dataUrl = canvas.toDataURL('image/png')
    const link = document.createElement('a')

    // Generate clean filename: e.g. manifest_Yerevan_to_Tbilisi_29-11-2026.png
    const dateStr = formatDate(props.manifest.generatedAt).replace(/\./g, '-')
    const fromCity = props.manifest.fromOffice?.city ? `_${props.manifest.fromOffice.city}` : ''
    const toCity = props.manifest.toOffice?.city ? `_to_${props.manifest.toOffice.city}` : ''
    const defaultName = `manifest${fromCity}${toCity}_${dateStr || 'airport'}.png`

    link.download = (customFilename || defaultName).replace(/[/\\?%*:|"<>]/g, '_')
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    return true
  } catch (err) {
    console.error('Failed to capture manifest table as image:', err)
    return false
  } finally {
    isCapturing.value = false
  }
}

defineExpose({
  tableRef,
  getTableElement: () => tableRef.value,
  downloadTableAsImage,
  isCapturing
})
</script>

<template>
  <div class="space-y-2">
    <!-- Toolbar with Checkbox -->
    <div class="flex items-center justify-between px-3 pt-3 pb-1">
      <label class="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors">
        <input
          v-model="showTnVedAndPrice"
          type="checkbox"
          class="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/40 focus:ring-2 cursor-pointer accent-primary"
        />
        <span>{{ t('manifest.table.showTnVedAndPrice') }}</span>
      </label>
    </div>

    <div class="w-full overflow-x-auto bg-white shadow-xs rounded-none">
      <table
        ref="tableRef"
        class="w-full border-collapse border border-black text-[12px] text-black bg-white select-text"
        :style="{ minWidth: showTnVedAndPrice ? '1200px' : '980px' }"
        style="font-family: 'Calibri', 'Arial', sans-serif;"
      >
        <thead>
          <!-- Row 1: Sender Header -->
          <tr class="border-b border-black">
            <th
              colspan="2"
              class="p-2 border border-black text-center font-normal text-slate-800 bg-slate-50/50"
              style="width: 166px; min-width: 166px;"
            >
              {{ t('manifest.table.senderHeader') }}
            </th>
            <th
              :colspan="showTnVedAndPrice ? 7 : 5"
              class="p-2 border border-black text-center font-semibold text-black"
            >
              <div>{{ t('manifest.table.recipientCompanyInfo') }}</div>
              {{ originOfficeString }}
            </th>
          </tr>

          <!-- Row 2: Destination Header -->
          <tr class="border-b border-black">
            <th
              colspan="2"
              class="p-2 border border-black text-center font-normal text-slate-800 bg-slate-50/50"
              style="width: 166px; min-width: 166px;"
            >
              {{ t('manifest.table.recipientHeader') }}
            </th>
            <th
              :colspan="showTnVedAndPrice ? 7 : 5"
              class="p-2 border border-black text-center font-semibold text-black leading-tight"
            >
              <div>{{ t('manifest.table.recipientCompanyInfo') }}</div>
              <div class="mt-0.5">{{ destinationOfficeString }}</div>
            </th>
          </tr>

          <!-- Row 3: Date Header -->
          <tr class="border-b border-black">
            <th
              colspan="2"
              class="p-2 border border-black text-center font-normal text-slate-800 bg-slate-50/50"
              style="width: 166px; min-width: 166px;"
            >
              {{ t('manifest.table.dateHeader') }}
            </th>
            <th
              :colspan="showTnVedAndPrice ? 7 : 5"
              class="p-2 border border-black text-center font-semibold text-black"
            >
              {{ formatDate(manifest.generatedAt) }}
            </th>
          </tr>

          <!-- Row 4: Column Table Headers -->
          <tr class="border-b border-black bg-slate-100/70 text-slate-900 font-normal">
            <!-- Col 1: Index (N) -->
            <th
              class="p-1.5 border border-black text-center font-normal"
              style="width: 36px; min-width: 36px;"
            >
              {{ t('manifest.table.colIndex') }}
            </th>

            <!-- Col 2: Waybill number (2-line wrapped) -->
            <th
              class="p-1.5 border border-black text-center font-normal leading-tight"
              style="width: 130px; min-width: 130px;"
            >
              {{ t('manifest.table.colWaybill') }}
            </th>

            <!-- Col 3: Sender (min 220px) -->
            <th
              class="p-1.5 border border-black text-center font-normal"
              style="width: 220px; min-width: 220px;"
            >
              {{ t('manifest.table.colSender') }}
            </th>

            <!-- Col 4: Recipient (min 200px) -->
            <th
              class="p-1.5 border border-black text-center font-normal"
              style="width: 200px; min-width: 200px;"
            >
              {{ t('manifest.table.colRecipient') }}
            </th>

            <!-- Col 5: Item name (min 240px, flex remaining) -->
            <th
              class="p-1.5 border border-black text-center font-normal"
              style="min-width: 240px;"
            >
              {{ t('manifest.table.colItemName') }}
            </th>

            <!-- Col 6 (Optional): TN Ved code (before Qty) -->
            <th
              v-if="showTnVedAndPrice"
              class="p-1.5 border border-black text-center font-normal leading-tight"
              style="width: 110px; min-width: 110px;"
            >
              {{ t('manifest.table.colTnVed') }}
            </th>

            <!-- Col 7 (or 6): Package quantity (min 80px) -->
            <th
              class="p-1.5 border border-black text-center font-normal"
              style="width: 80px; min-width: 80px;"
            >
              {{ t('manifest.table.colQuantity') }}
            </th>

            <!-- Col 8 (or 7): Item weight (min 85px) -->
            <th
              class="p-1.5 border border-black text-center font-normal"
              style="width: 85px; min-width: 85px;"
            >
              {{ t('manifest.table.colWeight') }}
            </th>

            <!-- Col 9 (Optional): Price (after Weight, kg - last column) -->
            <th
              v-if="showTnVedAndPrice"
              class="p-1.5 border border-black text-center font-normal leading-tight"
              style="width: 110px; min-width: 110px;"
            >
              {{ t('manifest.table.colPrice') }}
            </th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(waybill, index) in displayWaybills"
            :key="waybill.orderId || waybill.waybillNumber"
            class="border-b border-black hover:bg-slate-50/50 transition-colors"
          >
            <!-- 1. Index -->
            <td class="p-1.5 border border-black text-center align-top font-medium text-slate-800">
              {{ index + 1 }}
            </td>

            <!-- 2. Waybill number -->
            <td class="p-1.5 border border-black text-center align-middle font-semibold text-black tracking-tight whitespace-nowrap">
              {{ waybill.waybillNumber || '-' }}
            </td>

            <!-- 3. Sender -->
            <td class="p-1.5 border border-black text-left align-top uppercase font-semibold text-black leading-[1.3]">
              <template v-if="waybill.sender?.isIndividual">
                <div v-if="waybill.sender.name">{{ waybill.sender.name }}</div>
                <div v-if="waybill.sender.documentNumber">{{ waybill.sender.documentNumber }}</div>
                <div v-if="waybill.sender.phoneNumber">{{ waybill.sender.phoneNumber }}</div>
              </template>
              <template v-else>
                <div v-if="waybill.sender?.taxpayerId">{{ waybill.sender.taxpayerId }}</div>
                <div v-if="waybill.sender?.name">{{ waybill.sender.name }}</div>
                <div v-if="waybill.sender?.phoneNumber">{{ waybill.sender.phoneNumber }}</div>
              </template>
            </td>

            <!-- 4. Recipient -->
            <td class="p-1.5 border border-black text-left align-top uppercase font-semibold text-black leading-[1.3]">
              <template v-if="waybill.recipient?.name && waybill.recipient?.phoneNumber">
                <div>{{ waybill.recipient.name }}</div>
                <div>{{ waybill.recipient.phoneNumber }}</div>
              </template>
              <template v-else-if="waybill.sender?.isIndividual">
                <div v-if="waybill.sender.name">{{ waybill.sender.name }}</div>
                <div v-if="waybill.sender.phoneNumber">{{ waybill.sender.phoneNumber }}</div>
              </template>
              <template v-else>
                <div v-if="waybill.sender?.name">{{ waybill.sender.name }}</div>
                <div v-if="waybill.sender?.phoneNumber">{{ waybill.sender.phoneNumber }}</div>
              </template>
            </td>

            <!-- 5. Item name (1:1 line matching) -->
            <td class="p-1.5 border border-black text-left align-top text-black">
              <template v-if="waybill.items && waybill.items.length > 0">
                <div
                  v-for="item in waybill.items"
                  :key="item.id"
                  class="leading-normal break-words"
                  :title="item.name"
                >
                  {{ item.name || '-' }}
                </div>
              </template>
              <div v-else class="leading-normal text-slate-400">-</div>
            </td>

            <!-- 6 (Optional): TN Ved code (before Qty) -->
            <td v-if="showTnVedAndPrice" class="p-1.5 border border-black text-center align-top text-black">
              <template v-if="waybill.items && waybill.items.length > 0">
                <div
                  v-for="item in waybill.items"
                  :key="item.id"
                  class="leading-normal whitespace-nowrap"
                  :title="item.tnVedCode || undefined"
                >
                  {{ item.tnVedCode || '-' }}
                </div>
              </template>
              <div v-else class="leading-normal text-slate-400">-</div>
            </td>

            <!-- 7 (or 6): Package quantity (top-left aligned, comma decimal) -->
            <td class="p-1.5 border border-black text-left align-top font-medium text-black whitespace-nowrap">
              <div class="leading-[1.3]">
                {{ formatDecimal(waybill.quantity) }}
              </div>
            </td>

            <!-- 8 (or 7): Item weight (1:1 line matching with Col 5, comma decimal) -->
            <td class="p-1.5 border border-black text-right align-top font-medium text-black whitespace-nowrap">
              <template v-if="waybill.items && waybill.items.length > 0">
                <div
                  v-for="item in waybill.items"
                  :key="item.id"
                  class="leading-[1.3]"
                >
                  {{ formatDecimal(item.weightKg) }}
                </div>
              </template>
              <div v-else class="leading-[1.3] text-slate-400">
                {{ formatDecimal(waybill.weightKg) }}
              </div>
            </td>

            <!-- 9 (Optional): Price (after Weight, kg - last column) -->
            <td v-if="showTnVedAndPrice" class="p-1.5 border border-black text-right align-top font-medium text-black whitespace-nowrap">
              <template v-if="waybill.items && waybill.items.length > 0">
                <div
                  v-for="item in waybill.items"
                  :key="item.id"
                  class="leading-[1.3]"
                >
                  {{ formatProductPrice(item.price) }}
                </div>
              </template>
              <div v-else class="leading-[1.3] text-slate-400">-</div>
            </td>
          </tr>

          <!-- Empty search results inside table -->
          <tr v-if="displayWaybills.length === 0">
            <td :colspan="showTnVedAndPrice ? 9 : 7" class="p-6 border border-black text-center text-slate-500 italic">
              {{ t('manifest.noSearchResults') }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
