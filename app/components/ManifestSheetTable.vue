<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { ManifestCountryInfo, ManifestResponse, ManifestWaybill } from '~/types/manifest'

interface Props {
  manifest: ManifestResponse
  waybills?: ManifestWaybill[]
}

const props = defineProps<Props>()
const { t, currentLanguage } = useI18n()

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

// Helper: Localized country name
const getLocalizedCountryName = (country?: ManifestCountryInfo | null): string => {
  if (!country) return ''
  const lang = currentLanguage.value || 'hy'
  if (lang === 'ru') return country.ruName || country.enName || country.hyName || ''
  if (lang === 'en') return country.enName || country.hyName || country.ruName || ''
  return country.hyName || country.enName || country.ruName || ''
}

// Formatted country strings
const originOfficeString = computed(() => {
  return props.manifest.fromCountry.enName === "Russia" ? t('manifest.table.ruHeaderValue') : t('manifest.table.hyHeaderValue')
})

const destinationOfficeString = computed(() => {
  return props.manifest.toCountry.enName === "Russia" ? t('manifest.table.ruHeaderValue') : t('manifest.table.hyHeaderValue')
})

// ── Image & Excel Export logic ──────────────────────────────────────────────
const tableRef = ref<HTMLTableElement | null>(null)
const isCapturing = ref(false)
const isExportingExcel = ref(false)

const buildDefaultFilename = (ext: 'png' | 'xlsx', customFilename?: string): string => {
  const dateStr = formatDate(props.manifest.generatedAt).replace(/\./g, '-')
  const fromName = getLocalizedCountryName(props.manifest.fromCountry)
  const toName = getLocalizedCountryName(props.manifest.toCountry)
  const fromPart = fromName ? `_${fromName}` : ''
  const toPart = toName ? `_to_${toName}` : ''
  const defaultName = `manifest${fromPart}${toPart}_${dateStr || 'airport'}.${ext}`
  return (customFilename || defaultName).replace(/[/\\?%*:|"<>]/g, '_')
}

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

    link.download = buildDefaultFilename('png', customFilename)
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

const downloadTableAsExcel = async (customFilename?: string): Promise<boolean> => {
  if (!tableRef.value || isExportingExcel.value) return false
  isExportingExcel.value = true

  try {
    const XLSX = await import('xlsx')
    const clonedTable = tableRef.value.cloneNode(true) as HTMLTableElement

    const getCellLines = (cell: Element | undefined): string[] => {
      if (!cell) return []
      const divs = cell.querySelectorAll('div')
      if (divs.length > 0) {
        return Array.from(divs).map((d) => (d.textContent || '').trim())
      }
      const text = (cell.textContent || '').trim()
      return text ? [text] : []
    }

    // 1. Preserve line breaks for stacked <div> lines in <thead> cells
    const headerCells = clonedTable.querySelectorAll('thead th, thead td')
    headerCells.forEach((cell) => {
      const lines = getCellLines(cell).filter(Boolean)
      if (lines.length > 0) {
        cell.textContent = lines.join('\n')
      }
    })

    // 2. Expand each waybill's sender, recipient, and products into separate <tr> rows in <tbody>
    const tbody = clonedTable.querySelector('tbody')
    if (tbody) {
      const originalRows = Array.from(tbody.querySelectorAll('tr'))
      const hasOptionalCols = showTnVedAndPrice.value

      originalRows.forEach((tr) => {
        const cells = Array.from(tr.cells)
        // Skip empty-state row (single cell with colspan)
        if (cells.length <= 1) return

        // Column indices in <tbody>:
        // Without optional cols: 0:Index, 1:Waybill, 2:Sender, 3:Recipient, 4:ItemName, 5:Qty, 6:Weight
        // With optional cols:    0:Index, 1:Waybill, 2:Sender, 3:Recipient, 4:ItemName, 5:TnVed, 6:Qty, 7:Weight, 8:Price
        const idxIndex = 0
        const idxWaybill = 1
        const idxSender = 2
        const idxRecipient = 3
        const idxItemName = 4
        const idxTnVed = hasOptionalCols ? 5 : -1
        const idxQty = hasOptionalCols ? 6 : 5
        const idxWeight = hasOptionalCols ? 7 : 6
        const idxPrice = hasOptionalCols ? 8 : -1

        // Normalize Qty cell
        const qtyCell = cells[idxQty]
        if (qtyCell) {
          qtyCell.textContent = getCellLines(qtyCell).filter(Boolean).join('\n')
        }

        const senderLines = getCellLines(cells[idxSender]).filter(Boolean)
        const recipientLines = getCellLines(cells[idxRecipient]).filter(Boolean)
        const itemNames = getCellLines(cells[idxItemName])
        const itemWeights = getCellLines(cells[idxWeight])
        const itemTnVeds = idxTnVed >= 0 ? getCellLines(cells[idxTnVed]) : []
        const itemPrices = idxPrice >= 0 ? getCellLines(cells[idxPrice]) : []

        const itemCount = Math.max(
          itemNames.length,
          itemWeights.length,
          itemTnVeds.length,
          itemPrices.length,
          1
        )
        const rowCount = Math.max(itemCount, senderLines.length, recipientLines.length, 1)

        // Populate first row
        if (cells[idxSender]) cells[idxSender].textContent = senderLines[0] ?? ''
        if (cells[idxRecipient]) cells[idxRecipient].textContent = recipientLines[0] ?? ''
        if (cells[idxItemName]) cells[idxItemName].textContent = itemNames[0] ?? '-'
        if (cells[idxWeight]) cells[idxWeight].textContent = itemWeights[0] ?? '-'
        if (idxTnVed >= 0 && cells[idxTnVed]) cells[idxTnVed].textContent = itemTnVeds[0] ?? '-'
        if (idxPrice >= 0 && cells[idxPrice]) cells[idxPrice].textContent = itemPrices[0] ?? '-'

        if (rowCount > 1) {
          // Span Index, Waybill, and Qty vertically across all rows for this waybill
          ;[idxIndex, idxWaybill, idxQty].forEach((colIdx) => {
            const cell = cells[colIdx]
            if (cell) cell.rowSpan = rowCount
          })

          // Insert additional <tr> rows for remaining sender, recipient, and product lines
          let anchorRow: HTMLTableRowElement = tr
          for (let i = 1; i < rowCount; i++) {
            const extraRow = clonedTable.ownerDocument.createElement('tr')
            const hasItemForRow = i < itemCount

            const tdSender = clonedTable.ownerDocument.createElement('td')
            tdSender.textContent = senderLines[i] ?? ''
            extraRow.appendChild(tdSender)

            const tdRecipient = clonedTable.ownerDocument.createElement('td')
            tdRecipient.textContent = recipientLines[i] ?? ''
            extraRow.appendChild(tdRecipient)

            const tdName = clonedTable.ownerDocument.createElement('td')
            tdName.textContent = hasItemForRow ? (itemNames[i] ?? '-') : ''
            extraRow.appendChild(tdName)

            if (hasOptionalCols) {
              const tdTnVed = clonedTable.ownerDocument.createElement('td')
              tdTnVed.textContent = hasItemForRow ? (itemTnVeds[i] ?? '-') : ''
              extraRow.appendChild(tdTnVed)
            }

            const tdWeight = clonedTable.ownerDocument.createElement('td')
            tdWeight.textContent = hasItemForRow ? (itemWeights[i] ?? '-') : ''
            extraRow.appendChild(tdWeight)

            if (hasOptionalCols) {
              const tdPrice = clonedTable.ownerDocument.createElement('td')
              tdPrice.textContent = hasItemForRow ? (itemPrices[i] ?? '-') : ''
              extraRow.appendChild(tdPrice)
            }

            anchorRow.after(extraRow)
            anchorRow = extraRow
          }
        }
      })
    }

    const wb = XLSX.utils.table_to_book(clonedTable, {
      sheet: 'Manifest',
      raw: true
    })

    const ws = wb.Sheets['Manifest']
    if (ws) {
      const cols = showTnVedAndPrice.value
        ? [
            { wch: 6 },
            { wch: 18 },
            { wch: 30 },
            { wch: 28 },
            { wch: 36 },
            { wch: 16 },
            { wch: 10 },
            { wch: 12 },
            { wch: 16 }
          ]
        : [
            { wch: 6 },
            { wch: 18 },
            { wch: 30 },
            { wch: 28 },
            { wch: 36 },
            { wch: 10 },
            { wch: 12 }
          ]
      ws['!cols'] = cols

      // Calculate row heights so multi-line Sender/Recipient and wrapped text are never clipped
      if (ws['!ref']) {
        const range = XLSX.utils.decode_range(ws['!ref'])
        const merges = ws['!merges'] || []
        const rowHeights = Array.from({ length: range.e.r + 1 }, (_, r) => ({
          hpt: r === 3 ? 26 : 20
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

            const text = String(cell.v)
            const merge = merges.find((m) => m.s.r === r && m.s.c === c)
            const colSpan = merge ? merge.e.c - merge.s.c + 1 : 1
            const rowSpan = merge ? merge.e.r - merge.s.r + 1 : 1

            let effectiveWidth = 0
            for (let cc = c; cc < c + colSpan; cc++) {
              effectiveWidth += cols[cc]?.wch ?? 15
            }

            const lines = estimateLines(text, effectiveWidth)
            const requiredHeight = Math.max(20, lines * 15 + 6)

            if (rowSpan === 1) {
              if (requiredHeight > rowHeights[r].hpt) {
                rowHeights[r].hpt = requiredHeight
              }
            } else {
              const currentTotal = rowHeights
                .slice(r, r + rowSpan)
                .reduce((acc, row) => acc + row.hpt, 0)
              if (requiredHeight > currentTotal) {
                const extraPerRow = Math.ceil((requiredHeight - currentTotal) / rowSpan)
                for (let rr = r; rr < r + rowSpan; rr++) {
                  rowHeights[rr].hpt += extraPerRow
                }
              }
            }
          }
        }

        ws['!rows'] = rowHeights
      }
    }

    XLSX.writeFile(wb, buildDefaultFilename('xlsx', customFilename))
    return true
  } catch (err) {
    console.error('Failed to export manifest table to Excel:', err)
    return false
  } finally {
    isExportingExcel.value = false
  }
}

defineExpose({
  tableRef,
  getTableElement: () => tableRef.value,
  downloadTableAsImage,
  downloadTableAsExcel,
  isCapturing,
  isExportingExcel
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
                <div v-if="waybill.sender?.name">{{ waybill.sender.name }}</div>
                <div v-if="waybill.sender?.taxpayerId">{{ waybill.sender.taxpayerId }}</div>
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
