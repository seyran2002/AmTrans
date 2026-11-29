<template>
  <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between pb-3 border-b border-slate-100">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <div>
          <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider">
            {{ t('manageOrders.receiversList') }}
          </h2>
          <span class="text-xs text-slate-400 font-medium">
            {{ totalReceiversCount }} {{ t('manageOrders.receiversCount') }}
          </span>
        </div>
      </div>
    </div>

    <!-- Self Recipient Highlight (when no receiver is assigned) -->
    <div
      v-if="isSelfRecipient"
      class="p-4 rounded-2xl bg-amber-50/60 border-2 border-amber-300/80 space-y-3 relative overflow-hidden"
    >
      <!-- Selected badge -->
      <div class="absolute top-0 right-0">
        <span class="inline-flex items-center gap-1 bg-amber-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-bl-xl uppercase tracking-wider">
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
          </svg>
          {{ t('manageOrders.selectedForOrder') }}
        </span>
      </div>

      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
          <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div>
          <span class="text-sm font-extrabold text-amber-950">
            {{ t('manageOrders.selfReceiver') }}
          </span>
          <span class="text-xs text-amber-700 font-medium block mt-0.5">
            {{ t('manageOrders.selfReceiverHint') }}
          </span>
        </div>
      </div>

      <!-- Owner details when self-receiver: Registered User -->
      <div v-if="order?.user" class="pt-2 border-t border-amber-200/60 space-y-2">
        <div class="flex items-start justify-between gap-2">
          <div>
            <span class="text-sm font-bold text-slate-900 block">
              {{ getUserDisplayName(order.user) }}
            </span>
            <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mt-0.5">
              {{ order.user.isIndividual === false ? t('manageOrders.legalEntity') : t('manageOrders.individual') }}
            </span>
          </div>
          <span v-if="order.user.code" class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200 font-mono font-bold text-[11px] shrink-0">
            {{ order.user.code }}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
          <div v-if="order.user.phoneNumber" class="flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <a :href="`tel:${order.user.phoneNumber}`" class="font-semibold text-primary hover:underline">
              {{ order.user.phoneNumber }}
            </a>
          </div>
          <div v-if="order.user.email" class="flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span class="truncate">{{ order.user.email }}</span>
          </div>
        </div>

        <div v-if="order.user.documentNumber || getUserDocType(order.user)" class="text-xs text-slate-700 flex items-center justify-between gap-2 pt-1 border-t border-amber-200/40">
          <span class="text-slate-500">{{ getUserDocType(order.user) || t('manageOrders.document') }}:</span>
          <span class="font-mono font-bold">{{ order.user.documentNumber || '—' }}</span>
        </div>
        <div v-if="order.user.taxpayerId" class="text-xs text-slate-700 flex items-center justify-between gap-2 pt-1 border-t border-amber-200/40">
          <span class="text-slate-500">{{ t('manageOrders.taxpayerId') }}:</span>
          <span class="font-mono font-bold">{{ order.user.taxpayerId }}</span>
        </div>
      </div>

      <!-- Owner details when self-receiver: Guest Owner (order.user is null) -->
      <div v-else-if="order && hasGuestOwner" class="pt-2 border-t border-amber-200/60 space-y-2">
        <div class="flex items-start justify-between gap-2">
          <div>
            <span class="text-sm font-bold text-slate-900 block">
              {{ guestOwnerDisplayName }}
            </span>
            <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mt-0.5">
              {{ order.guestIsIndividual === false ? t('manageOrders.legalEntity') : t('manageOrders.individual') }}
            </span>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
          <div v-if="order.guestPhoneNumber" class="flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <a :href="`tel:${order.guestPhoneNumber}`" class="font-semibold text-primary hover:underline">
              {{ order.guestPhoneNumber }}
            </a>
          </div>
          <div v-if="order.guestEmail" class="flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span class="truncate">{{ order.guestEmail }}</span>
          </div>
        </div>

        <!-- Individual: Document Type and Document Number -->
        <div v-if="order.guestIsIndividual !== false && (order.guestDocumentNumber || guestDocTypeName)" class="text-xs text-slate-700 flex items-center justify-between gap-2 pt-1 border-t border-amber-200/40">
          <span class="text-slate-500">{{ guestDocTypeName || t('manageOrders.document') }}:</span>
          <span class="font-mono font-bold">{{ order.guestDocumentNumber || '—' }}</span>
        </div>

        <!-- Legal entity: Taxpayer ID. Do not display individual document details. -->
        <div v-else-if="order.guestIsIndividual === false && order.guestTaxpayerId" class="text-xs text-slate-700 flex items-center justify-between gap-2 pt-1 border-t border-amber-200/40">
          <span class="text-slate-500">{{ t('manageOrders.taxpayerId') }}:</span>
          <span class="font-mono font-bold">{{ order.guestTaxpayerId }}</span>
        </div>
      </div>
    </div>

    <!-- Guest Receiver (when order.receiver is null, but guest receiver exists) -->
    <div
      v-if="hasGuestReceiver"
      class="p-3.5 rounded-2xl border space-y-2 transition-all relative overflow-hidden bg-primary/5 border-primary/30 ring-1 ring-primary/20"
    >
      <!-- Selected badge for assigned guest receiver -->
      <div class="absolute top-0 right-0">
        <span class="inline-flex items-center gap-1 bg-primary text-white text-[10px] font-bold px-2.5 py-1 rounded-bl-xl uppercase tracking-wider">
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
          </svg>
          {{ t('manageOrders.selectedForOrder') }}
        </span>
      </div>

      <!-- Receiver name -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-sm font-bold text-slate-900 truncate">
            {{ guestReceiverFullName || '—' }}
          </span>
        </div>
      </div>

      <!-- Receiver details (Phone) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
        <div v-if="order?.guestReceiverPhoneNumber" class="flex items-center gap-2 text-slate-600">
          <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          <a :href="`tel:${order.guestReceiverPhoneNumber}`" class="font-semibold text-primary hover:underline">
            {{ order.guestReceiverPhoneNumber }}
          </a>
        </div>
      </div>
    </div>

    <!-- Receivers List -->
    <div v-if="receivers.length > 0" class="space-y-2.5">
      <div
        v-for="receiver in receivers"
        :key="receiver.id"
        class="p-3.5 rounded-2xl border space-y-2 transition-all relative overflow-hidden"
        :class="isSelected(receiver.id)
          ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/20'
          : 'bg-slate-50/80 border-slate-200/70 hover:border-slate-300'"
      >
        <!-- Selected badge for assigned receiver -->
        <div v-if="isSelected(receiver.id)" class="absolute top-0 right-0">
          <span class="inline-flex items-center gap-1 bg-primary text-white text-[10px] font-bold px-2.5 py-1 rounded-bl-xl uppercase tracking-wider">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
            </svg>
            {{ t('manageOrders.selectedForOrder') }}
          </span>
        </div>

        <!-- Receiver name & code -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-sm font-bold text-slate-900 truncate">
              {{ receiver.firstName }} {{ receiver.lastName }}
            </span>
          </div>

          <div v-if="receiver.code">
            <span
              class="px-2 py-0.5 rounded-md font-mono font-bold text-[11px] border shrink-0"
              :class="isSelected(receiver.id)
                ? 'bg-primary/10 text-primary border-primary/20'
                : 'bg-slate-100 text-slate-600 border-slate-200'"
            >
              {{ receiver.code }}
            </span>
          </div>
        </div>

        <!-- Receiver details -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
          <!-- Phone -->
          <div v-if="receiver.phoneNumber" class="flex items-center gap-2 text-slate-600">
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <a :href="`tel:${receiver.phoneNumber}`" class="font-semibold text-primary hover:underline">
              {{ receiver.phoneNumber }}
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- No Receivers -->
    <div
      v-else-if="!isSelfRecipient && !hasGuestReceiver"
      class="text-center py-6 text-xs text-slate-400 italic"
    >
      {{ t('manageOrders.noReceivers') }}
    </div>

    <!-- Order Owner Info Section (when a receiver is assigned and order prop is provided) -->
    <div v-if="order && !isSelfRecipient" class="mt-4 pt-4 border-t border-slate-100 space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          <svg class="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          {{ t('manageOrders.customer') }}
        </span>
        <BaseBadge :variant="(order.user ? order.user.isIndividual === false : order.guestIsIndividual === false) ? 'info' : 'secondary'" size="sm">
          {{ (order.user ? order.user.isIndividual === false : order.guestIsIndividual === false) ? t('manageOrders.legalEntity') : t('manageOrders.individual') }}
        </BaseBadge>
      </div>

      <!-- Registered Customer Owner -->
      <div v-if="order.user" class="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-2 text-xs">
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-bold text-slate-900 truncate">
            {{ getUserDisplayName(order.user) }}
          </span>
          <span v-if="order.user.code" class="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-mono font-bold text-[11px] border border-primary/20 shrink-0">
            {{ order.user.code }}
          </span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-600">
          <div v-if="order.user.phoneNumber" class="flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <a :href="`tel:${order.user.phoneNumber}`" class="font-semibold text-primary hover:underline">
              {{ order.user.phoneNumber }}
            </a>
          </div>
          <div v-if="order.user.email" class="flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span class="truncate">{{ order.user.email }}</span>
          </div>
        </div>
        <div v-if="order.user.documentNumber || getUserDocType(order.user)" class="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/60">
          <span class="text-slate-500 font-medium">{{ getUserDocType(order.user) || t('manageOrders.document') }}:</span>
          <span class="font-mono font-bold text-slate-800">{{ order.user.documentNumber || '—' }}</span>
        </div>
        <div v-if="order.user.taxpayerId" class="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/60">
          <span class="text-slate-500 font-medium">{{ t('manageOrders.taxpayerId') }}:</span>
          <span class="font-mono font-bold text-slate-800">{{ order.user.taxpayerId }}</span>
        </div>
      </div>

      <!-- Guest Customer Owner (when order.user is null) -->
      <div v-else-if="hasGuestOwner" class="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-2 text-xs">
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-bold text-slate-900 truncate">
            {{ guestOwnerDisplayName }}
          </span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-600">
          <div v-if="order.guestPhoneNumber" class="flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <a :href="`tel:${order.guestPhoneNumber}`" class="font-semibold text-primary hover:underline">
              {{ order.guestPhoneNumber }}
            </a>
          </div>
          <div v-if="order.guestEmail" class="flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span class="truncate">{{ order.guestEmail }}</span>
          </div>
        </div>

        <!-- Individual: Document type & number -->
        <div v-if="order.guestIsIndividual !== false && (order.guestDocumentNumber || guestDocTypeName)" class="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/60">
          <span class="text-slate-500 font-medium">{{ guestDocTypeName || t('manageOrders.document') }}:</span>
          <span class="font-mono font-bold text-slate-800">{{ order.guestDocumentNumber || '—' }}</span>
        </div>

        <!-- Legal Entity: Taxpayer ID -->
        <div v-else-if="order.guestIsIndividual === false && order.guestTaxpayerId" class="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/60">
          <span class="text-slate-500 font-medium">{{ t('manageOrders.taxpayerId') }}:</span>
          <span class="font-mono font-bold text-slate-800">{{ order.guestTaxpayerId }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import BaseBadge from '~/components/ui/BaseBadge.vue'
import type { Receiver } from '~/types/receiver'
import type { Order, OrderUser } from '~/types/order'

interface Props {
  receivers?: Receiver[]
  selectedReceiverId?: string | null
  order?: Order | null
}

const props = withDefaults(defineProps<Props>(), {
  receivers: () => [],
  selectedReceiverId: null,
  order: null
})

const { t, currentLanguage } = useI18n()

const hasGuestReceiver = computed<boolean>(() => {
  return !!(
    props.order?.guestReceiverFirstName ||
    props.order?.guestReceiverLastName ||
    props.order?.guestReceiverPhoneNumber
  )
})

const guestReceiverFullName = computed<string>(() => {
  return [props.order?.guestReceiverFirstName, props.order?.guestReceiverLastName].filter(Boolean).join(' ')
})

const hasReceiver = computed<boolean>(() => {
  return !!props.selectedReceiverId || !!props.order?.receiver || hasGuestReceiver.value
})

/** True when the order has no assigned receiver → the owner themselves is the recipient */
const isSelfRecipient = computed<boolean>(() => {
  return !hasReceiver.value
})

const isSelected = (receiverId: string): boolean => {
  return !!props.selectedReceiverId && props.selectedReceiverId === receiverId
}

const totalReceiversCount = computed<number>(() => {
  return (props.receivers?.length || 0) + (hasGuestReceiver.value ? 1 : 0)
})

const hasGuestOwner = computed<boolean>(() => {
  if (!props.order) return false
  return !props.order.user && !!(
    props.order.guestFirstName ||
    props.order.guestLastName ||
    props.order.guestPhoneNumber ||
    props.order.guestCompanyName ||
    props.order.guestEmail
  )
})

const guestOwnerDisplayName = computed<string>(() => {
  if (!props.order) return ''
  const o = props.order
  if (o.guestIsIndividual === false && o.guestCompanyName) {
    return o.guestCompanyName
  }
  const parts = [o.guestFirstName, o.guestLastName].filter(Boolean)
  if (parts.length > 0) return parts.join(' ')
  return o.guestCompanyName || o.guestEmail?.split('@')[0] || t('manageOrders.customer')
})

const guestDocTypeName = computed<string>(() => {
  if (!props.order) return ''
  const o = props.order
  if (currentLanguage.value === 'hy' && o.guestHyDocumentType) return o.guestHyDocumentType
  if (currentLanguage.value === 'ru' && o.guestRuDocumentType) return o.guestRuDocumentType
  if (currentLanguage.value === 'en' && o.guestEnDocumentType) return o.guestEnDocumentType
  return o.guestEnDocumentType || o.guestHyDocumentType || o.guestRuDocumentType || ''
})

const getUserDisplayName = (u: OrderUser): string => {
  if (u.isIndividual === false && u.companyName) {
    return u.companyName
  }
  const parts = [u.firstName, u.lastName].filter(Boolean)
  if (parts.length > 0) return parts.join(' ')
  return u.email?.split('@')[0] || 'User'
}

const getUserDocType = (u: OrderUser): string => {
  if (currentLanguage.value === 'hy' && u.hyDocumentType) return u.hyDocumentType
  if (currentLanguage.value === 'ru' && u.ruDocumentType) return u.ruDocumentType
  if (currentLanguage.value === 'en' && u.enDocumentType) return u.enDocumentType
  return u.enDocumentType || u.hyDocumentType || u.ruDocumentType || ''
}
</script>