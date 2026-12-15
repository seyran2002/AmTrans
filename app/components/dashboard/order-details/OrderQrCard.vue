<template>
  <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between pb-3 border-b border-slate-100">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
          </svg>
        </div>
        <div>
          <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider">
            {{ t('manageOrders.qrCodeTitle') }}
          </h2>
          <span class="text-xs text-slate-400 font-medium">
            {{ t('manageOrders.qrCodeSubtitle') }}
          </span>
        </div>
      </div>

      <!-- Print A5 Button -->
      <BaseButton
        v-if="displayQrCode || order.qrCode"
        type="button"
        size="sm"
        variant="primary"
        :block="false"
        :loading="isPrinting"
        :disabled="isQrLoading"
        @click="printCard"
      >
        <svg v-if="!isPrinting" class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
        </svg>
        <span>{{ isPrinting ? t('manageOrders.printing') : t('manageOrders.printLabel') }}</span>
      </BaseButton>
    </div>

    <!-- ── Printable Panel ──────────────────────────────────────────────── -->
    <div ref="printableRef" class="printable-card rounded-2xl overflow-hidden border border-slate-200/80 bg-white">
      <!-- QR Code Display Area -->
      <div class="printable-qr-area flex flex-col items-center justify-center p-6 bg-slate-50/80 text-center">
        <div v-if="displayQrCode" class="relative p-3 bg-white rounded-2xl shadow-sm border border-slate-200/80 inline-block">
          <img
            ref="qrImgRef"
            :src="displayQrCode"
            data-qr-image="true"
            alt="Order QR Code"
            class="w-44 h-44 object-contain rounded-lg block"
            loading="eager"
          />
          <span class="block text-xs font-mono font-bold text-slate-600 mt-2 tracking-wider">
            {{ order.trackingNumber || '' }}
          </span>
        </div>

        <div v-else-if="isQrLoading" class="w-44 h-44 flex flex-col items-center justify-center text-slate-400 gap-2 py-8">
          <svg class="w-6 h-6 animate-spin text-primary" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span class="text-[11px] font-medium">{{ t('manageOrders.saving') }}</span>
        </div>

        <div v-else class="text-xs text-slate-400 italic py-8">
          {{ t('manageOrders.emptyTitle') }}
        </div>
      </div>

      <!-- ── Shipment Summary Fields ────────────────────────────────────── -->
      <div class="px-4 pb-4 space-y-2.5">
        <!-- Route: From Office (Country, City) → To Office (Country, City) -->
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
          <!-- Departure / Origin -->
          <div class="flex items-center gap-2.5">
            <div class="w-6 h-6 rounded-lg bg-blue-50 text-primary flex items-center justify-center shrink-0 border border-blue-100">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="4" fill="currentColor" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {{ t('manageOrders.originOffice') }}
              </p>
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight">
                {{ fromLabel }}
              </p>
            </div>
          </div>

          <!-- Connecting Divider Arrow -->
          <div class="flex items-center pl-2.5 gap-2">
            <div class="w-0.5 h-3 bg-slate-300 ml-0.5" />
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          <!-- Destination / Arrival -->
          <div class="flex items-center gap-2.5">
            <div class="w-6 h-6 rounded-lg bg-amber-50 text-secondary flex items-center justify-center shrink-0 border border-amber-200/60">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {{ t('manageOrders.destinationOffice') }}
              </p>
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight">
                {{ toLabel }}
              </p>
            </div>
          </div>
        </div>

        <!-- Departure Date (Flight Day) -->
        <div class="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200/70">
          <div class="flex items-center gap-2.5">
            <div class="w-6 h-6 rounded-lg bg-blue-100 text-primary flex items-center justify-center shrink-0 border border-blue-200/70">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a.7.7 0 0 0-.7 1.2l5.4 3.4-3.7 3.7-2-.4a.7.7 0 0 0-.7 1.1l2.4 2.4 2.4 2.4a.7.7 0 0 0 1.1-.7l-.4-2 3.7-3.7 3.4 5.4a.7.7 0 0 0 1.2-.7z" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {{ t('manageOrders.departureDate') }}
              </p>
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight">
                {{ departureDateLabel }}
              </p>
            </div>
          </div>
        </div>

        <!-- Contact Person: Receiver or fallback to Customer -->
        <div v-if="contactName" class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div class="flex items-center gap-2.5">
            <div class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/60">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {{ t('manageOrders.contactPerson') }}
              </p>
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight truncate">
                {{ contactName }}
              </p>
              <p v-if="contactPhone" class="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                {{ contactPhone }}
              </p>
            </div>
          </div>
        </div>

        <!-- Package Metrics: Pieces · Actual Weight · Volumetric Weight -->
        <div class="flex items-stretch gap-2">
          <!-- Number of Pieces -->
          <div class="flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200/70 text-center space-y-0.5">
            <p class="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-tight break-words hyphens-auto">
              {{ t('orders.pieceCount') }}
            </p>
            <p class="text-base font-extrabold text-slate-900 leading-tight">
              {{ totalPackages }}
            </p>
            <p class="text-[10px] font-medium text-slate-400">
              {{ t('orders.pieces') }}
            </p>
          </div>

          <!-- Actual Weight -->
          <div class="flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200/70 text-center space-y-0.5">
            <p class="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-tight break-words hyphens-auto">
              {{ t('manageOrders.weight') }}
            </p>
            <p class="text-base font-extrabold text-slate-900 leading-tight">
              {{ actualWeight }}
            </p>
            <p class="text-[10px] font-medium text-slate-400">
              kg
            </p>
          </div>

          <!-- Volumetric Weight -->
          <div class="flex-1 p-2 rounded-xl bg-blue-50/60 border border-blue-200/70 text-center space-y-0.5">
            <p class="text-[9px] font-bold text-primary uppercase tracking-wider leading-tight break-words hyphens-auto">
              {{ t('manageOrders.volumetricWeight') }}
            </p>
            <p class="text-base font-extrabold text-primary leading-tight">
              {{ volumetricWeight }}
            </p>
            <p class="text-[10px] font-medium text-primary/70">
              kg
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Order Link Box with Copy Button (outside printable card) -->
    <div class="space-y-1.5 text-xs">
      <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
        {{ t('manageOrders.route') }} URL
      </span>
      <div class="flex items-center gap-1.5 bg-slate-50 rounded-xl p-1.5 border border-slate-200/70">
        <input
          type="text"
          readonly
          :value="orderPageUrl"
          class="bg-transparent text-slate-600 font-mono text-[11px] px-2 py-1 w-full focus:outline-hidden select-all truncate"
        />
        <button
          type="button"
          @click="copyUrl"
          class="px-2.5 py-1 text-xs font-bold rounded-lg transition-colors shrink-0 cursor-pointer"
          :class="copied ? 'bg-emerald-600 text-white' : 'bg-primary text-white hover:bg-primary/90'"
        >
          {{ copied ? t('manageOrders.copied') : t('manageOrders.copyLink') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useSystemSettings } from '~/composables/useSystemSettings'
import { calculateTotalOrderWeights } from '~/utils/packageCalculator'
import { formatDate } from '~/utils/formatDate'
import BaseButton from '~/components/ui/BaseButton.vue'
import type { Order, OrderOffice, OrderPackageItem } from '~/types/order'

interface Props {
  order: Order
}

const props = defineProps<Props>()
const { t, currentLanguage } = useI18n()
const copied = ref(false)
const isPrinting = ref(false)
const isQrLoading = ref(true)
const displayQrCode = ref<string>('')

// ─── Refs for capture ────────────────────────────────────────────────────────
const printableRef = ref<HTMLElement | null>(null)
const qrImgRef = ref<HTMLImageElement | null>(null)

// ─── System settings for volumetric divisor ──────────────────────────────────
const { volumetricDivisor, fetchSettings } = useSystemSettings()

onMounted(async () => {
  await Promise.all([
    fetchSettings().catch(() => {}),
    loadQrCode()
  ])
})

watch(
  () => [props.order.id, props.order.qrCode],
  () => {
    loadQrCode()
  }
)

const orderPackages = computed<OrderPackageItem[]>(() => {
  if (props.order.packages && Array.isArray(props.order.packages) && props.order.packages.length > 0) {
    return props.order.packages
  }
  return []
})

const orderWeights = computed(() => {
  return calculateTotalOrderWeights(orderPackages.value, volumetricDivisor.value || 6000)
})

const totalPackages = computed<number>(() => {
  return orderPackages.value.length || 1
})

const actualWeight = computed<string>(() => {
  return orderWeights.value.totalActualWeight.toFixed(2)
})

const volumetricWeight = computed<string>(() => {
  return orderWeights.value.totalVolumetricWeight.toFixed(2)
})

// ─── Route labels (supports active locale) ───────────────────────────────────
const getCountryName = (country?: { enName?: string; hyName?: string; ruName?: string } | null): string => {
  if (!country) return ''
  if (currentLanguage.value === 'hy' && country.hyName) return country.hyName
  if (currentLanguage.value === 'ru' && country.ruName) return country.ruName
  return country.enName || ''
}

const buildOfficeLabel = (office?: OrderOffice | null): string => {
  if (!office) return '—'
  const country = getCountryName(office.country)
  return `${office.fullAddress}, ${country}` || '—'
}

const fromLabel = computed(() => buildOfficeLabel(props.order.fromOffice))
const toLabel   = computed(() => buildOfficeLabel(props.order.toOffice))

// ─── Departure Date (Flight Day) ──────────────────────────────────────────────
const departureDateLabel = computed(() =>
  props.order.flightSchedule?.date
    ? formatDate(props.order.flightSchedule.date)
    : t('manageOrders.notSpecified')
)

// ─── Contact Person (receiver → fallback to customer/user → fallback to guestReceiver) ───
const contactName = computed(() => {
  const r = props.order.receiver
  if (r?.firstName || r?.lastName) {
    return [r.firstName, r.lastName].filter(Boolean).join(' ')
  }
  const u = props.order.user
  if (u?.firstName || u?.lastName) {
    return [u.firstName, u.lastName].filter(Boolean).join(' ')
  }
  if (props.order.guestReceiverFirstName || props.order.guestReceiverLastName) {
    return [props.order.guestReceiverFirstName, props.order.guestReceiverLastName].filter(Boolean).join(' ')
  }
  return ''
})

const contactPhone = computed(() => {
  const r = props.order.receiver
  if (r?.phoneNumber) return r.phoneNumber
  const u = props.order.user
  if (u?.phoneNumber) return u.phoneNumber
  if (props.order.guestReceiverPhoneNumber) return props.order.guestReceiverPhoneNumber
  return ''
})

// ─── URL copy ────────────────────────────────────────────────────────────────
const orderPageUrl = computed(() => {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/dashboard/manage-orders/${props.order.id}`
  }
  return `/dashboard/manage-orders/${props.order.id}`
})

const copyUrl = async () => {
  try {
    await navigator.clipboard.writeText(orderPageUrl.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // fallback
  }
}

// ─── QR Code Loader (Data URL immune to CORS) ────────────────────────────────
const loadQrCode = async () => {
  isQrLoading.value = true
  const raw = props.order.qrCode

  // 1. If backend order qrCode is already a base64 Data URL, use it directly
  if (raw && raw.startsWith('data:image/')) {
    displayQrCode.value = raw
    isQrLoading.value = false
    return
  }

  // 2. Generate crisp high-resolution QR code locally using 'qrcode'
  // This guarantees an origin-clean base64 Data URL with zero CORS issues, instant loading, and no canvas tainting.
  try {
    const QRCode = (await import('qrcode')).default
    const urlToEncode = orderPageUrl.value || (typeof window !== 'undefined' ? `${window.location.origin}/dashboard/manage-orders/${props.order.id}` : props.order.id)
    const generated = await QRCode.toDataURL(urlToEncode, {
      width: 400,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    })
    displayQrCode.value = generated
  } catch (err) {
    console.error('Failed to generate local QR code:', err)
    if (raw) {
      displayQrCode.value = raw
    }
  } finally {
    isQrLoading.value = false
  }
}

// ─── Print Card Automatically Fitted to One A5 Portrait Page ──────────────────
const PRINT_STYLE_ID = 'order-qr-a5-print-style'
let activePrintCleanup: (() => void) | null = null

const printCard = async () => {
  if (!printableRef.value || isPrinting.value || typeof window === 'undefined') return
  isPrinting.value = true

  // Clean up any leftover print state before starting
  if (activePrintCleanup) {
    activePrintCleanup()
  }

  try {
    // 1. Ensure QR Code data URL is loaded
    if (!displayQrCode.value || isQrLoading.value) {
      await loadQrCode()
    }

    // 2. Ensure QR image is fully loaded and decoded in DOM
    if (qrImgRef.value) {
      if (!qrImgRef.value.complete) {
        await new Promise<void>((resolve) => {
          qrImgRef.value!.onload = () => resolve()
          qrImgRef.value!.onerror = () => resolve()
          setTimeout(resolve, 800)
        })
      }
      if ('decode' in qrImgRef.value) {
        await qrImgRef.value.decode().catch(() => {})
      }
    }

    await nextTick()

    const cardEl = printableRef.value
    const rect = cardEl.getBoundingClientRect()
    const contentWidth = Math.max(cardEl.scrollWidth, rect.width, 1)
    const contentHeight = Math.max(cardEl.scrollHeight, rect.height, 1)

    // A5 portrait: 148mm × 210mm, with 6mm page margins => 136mm × 198mm printable area
    const PX_PER_MM = 96 / 25.4
    const PAGE_MARGIN_MM = 6
    const availableWidthPx = (148 - PAGE_MARGIN_MM * 2) * PX_PER_MM
    const availableHeightPx = (210 - PAGE_MARGIN_MM * 2) * PX_PER_MM

    const scaleX = availableWidthPx / contentWidth
    const scaleY = availableHeightPx / contentHeight
    const scale = Math.max(0.1, Math.min(1, scaleX, scaleY))

    // Mark target element and its ancestor chain so everything else can be hidden cleanly
    const ancestors: HTMLElement[] = []
    let parent = cardEl.parentElement
    while (parent && parent !== document.documentElement) {
      parent.setAttribute('data-qr-print-ancestor', 'true')
      ancestors.push(parent)
      parent = parent.parentElement
    }

    cardEl.setAttribute('data-qr-print-target', 'true')
    cardEl.style.setProperty('--qr-print-scale', String(scale))
    cardEl.style.setProperty('--qr-print-width', `${contentWidth}px`)
    document.body.classList.add('is-printing-qr-card')

    // Inject scoped A5 print stylesheet dynamically
    const styleEl = document.createElement('style')
    styleEl.id = PRINT_STYLE_ID
    styleEl.textContent = `
      @page {
        size: 148mm 210mm;
        margin: ${PAGE_MARGIN_MM}mm;
      }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          width: 100% !important;
          height: auto !important;
          overflow: visible !important;
        }
        body.is-printing-qr-card *:not([data-qr-print-ancestor]):not([data-qr-print-target]):not([data-qr-print-target] *) {
          display: none !important;
        }
        body.is-printing-qr-card [data-qr-print-ancestor] {
          margin: 0 !important;
          padding: 0 !important;
          border: none !important;
          box-shadow: none !important;
          background: transparent !important;
          width: 100% !important;
          max-width: none !important;
          min-height: 0 !important;
          height: auto !important;
          overflow: visible !important;
          position: static !important;
          transform: none !important;
          display: block !important;
        }
        body.is-printing-qr-card [data-qr-print-target] {
          width: var(--qr-print-width, auto) !important;
          margin: 0 auto !important;
          transform: scale(var(--qr-print-scale, 1)) !important;
          transform-origin: top center !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        body.is-printing-qr-card [data-qr-print-target] * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    `
    document.head.appendChild(styleEl)

    let cleanedUp = false
    const cleanup = () => {
      if (cleanedUp) return
      cleanedUp = true
      window.removeEventListener('afterprint', cleanup)
      document.body.classList.remove('is-printing-qr-card')
      cardEl.removeAttribute('data-qr-print-target')
      cardEl.style.removeProperty('--qr-print-scale')
      cardEl.style.removeProperty('--qr-print-width')
      ancestors.forEach((el) => el.removeAttribute('data-qr-print-ancestor'))
      styleEl.remove()
      isPrinting.value = false
      if (activePrintCleanup === cleanup) {
        activePrintCleanup = null
      }
    }

    activePrintCleanup = cleanup
    window.addEventListener('afterprint', cleanup, { once: true })

    // Trigger native browser print dialog
    window.print()
  } catch (err) {
    console.error('Print QR card failed:', err)
    if (activePrintCleanup) {
      activePrintCleanup()
    } else {
      isPrinting.value = false
    }
  }
}

onBeforeUnmount(() => {
  if (activePrintCleanup) {
    activePrintCleanup()
  }
})
</script>
