<template>
  <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm space-y-4 sm:space-y-5">
    <!-- ── Card Header ────────────────────────────────────────────────── -->
    <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-wrap gap-2">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <div>
          <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider">
            {{ t('payments.title') }}
          </h2>
          <span class="text-xs text-slate-400 font-medium">
            {{ t('payments.subtitle') }}
          </span>
        </div>
      </div>

      <!-- Payment Status Badge -->
      <BaseBadge :variant="statusBadgeVariant" size="md">
        <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="statusDotClass" />
        <span class="font-bold tracking-wide">{{ statusBadgeLabel }}</span>
      </BaseBadge>
    </div>

    <!-- ── Financial Balances Grid ────────────────────────────────────── -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <!-- 1. Total Price -->
      <div class="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col justify-between">
        <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          {{ t('payments.orderTotal') }}
        </span>
        <div class="mt-2 space-y-1">
          <div>
            <span class="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              {{ formatMoney(currentSummary.orderTotalAMD, 'AMD') }}
            </span>
            <span class="text-xs font-bold text-slate-500 ml-1">AMD</span>
          </div>
          <!-- Base Price (when additional charge is applied) -->
          <div v-if="hasAdditionalCharge && effectiveOrder.price !== undefined && effectiveOrder.price !== null" class="text-[11px] font-medium text-slate-400">
            {{ formatMoney(effectiveOrder.price, 'AMD') }} + {{ formatMoney(displayedAdditionalChargeAMD, 'AMD') }} AMD
          </div>
          <!-- RUB Order Total (when rate is available) -->
          <div v-if="hasRubRate && orderTotalRUB !== null" class="text-xs font-semibold text-slate-500">
            <span>≈ {{ formatMoney(orderTotalRUB, 'RUB') }}</span>
            <span class="ml-1">RUB</span>
          </div>
        </div>
      </div>

      <!-- 2. Total Paid -->
      <div class="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 flex flex-col justify-between">
        <span class="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
          {{ t('payments.totalPaid') }}
        </span>
        <div class="mt-2 space-y-1">
          <div>
            <span class="text-base sm:text-lg font-black text-emerald-800 tracking-tight">
              {{ formatMoney(currentSummary.totalPaidAMD, 'AMD') }}
            </span>
            <span class="text-xs font-bold text-emerald-600 ml-1">AMD</span>
          </div>
          <!-- RUB Total Paid (when rate is available) -->
          <div v-if="hasRubRate && totalPaidRUB !== null" class="text-xs font-semibold text-emerald-700/80">
            <span>≈ {{ formatMoney(totalPaidRUB, 'RUB') }}</span>
            <span class="ml-1">RUB</span>
          </div>
        </div>
      </div>

      <!-- 3. Remaining Balance -->
      <div
        class="p-3.5 rounded-2xl border flex flex-col justify-between transition-colors"
        :class="isFullyPaid ? 'bg-slate-50/80 border-slate-200/80' : 'bg-primary/5 border-primary/20'"
      >
        <span
          class="text-[11px] font-bold uppercase tracking-wider"
          :class="isFullyPaid ? 'text-slate-400' : 'text-primary'"
        >
          {{ t('payments.remainingBalance') }}
        </span>
        <div class="mt-2 space-y-1">
          <!-- AMD Remaining -->
          <div>
            <span
              class="text-base sm:text-lg font-black tracking-tight"
              :class="isFullyPaid ? 'text-slate-700' : 'text-primary'"
            >
              {{ formatMoney(currentSummary.remainingAMD, 'AMD') }}
            </span>
            <span class="text-xs font-bold text-slate-500 ml-1">AMD</span>
          </div>
          <!-- RUB Remaining (when available) -->
          <div v-if="hasRubRemaining" class="text-xs font-semibold text-slate-500">
            <span>≈ {{ formatMoney(currentSummary.remainingRUB, 'RUB') }}</span>
            <span class="ml-1">RUB</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Exchange Rate Notice (if rate is available on order) -->
    <div
      v-if="order.rate && Number(order.rate) > 0"
      class="text-[11px] font-medium text-slate-400 text-right"
    >
      {{ t('payments.rateNotice').replace('{rate}', String(order.rate)) }}
    </div>

    <!-- ── Additional Charge Section ──────────────────────────────────── -->
    <div class="pt-3 border-t border-slate-100 space-y-3">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 class="text-xs font-bold text-slate-800 uppercase tracking-wider">
            {{ t('payments.additionalCharge.title') }}
          </h3>
          <p class="text-[11px] text-slate-400 font-medium">
            {{ t('payments.additionalCharge.subtitle') }}
          </p>
        </div>

        <BaseButton
          v-if="canRegisterPayment"
          type="button"
          variant="outline"
          size="sm"
          :block="false"
          @click="openAdditionalChargeModal"
        >
          <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              v-if="hasAdditionalCharge"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
            <path
              v-else
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
          <span>
            {{ hasAdditionalCharge ? t('payments.additionalCharge.editButton') : t('payments.additionalCharge.addButton') }}
          </span>
        </BaseButton>
      </div>

      <SuccessBanner v-if="additionalChargeSuccess" :message="additionalChargeSuccess" />

      <div
        v-if="hasAdditionalCharge || additionalChargeResult"
        class="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
      >
        <!-- Additional Charge Amount & Currency -->
        <div class="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80">
          <span class="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
            {{ t('payments.additionalCharge.amount') }}
          </span>
          <div class="mt-1 font-extrabold text-sm text-amber-950">
            {{ formatMoney(displayedAdditionalCharge, displayedAdditionalChargeCurrency || 'AMD') }}
            <span class="text-xs font-bold ml-0.5">{{ displayedAdditionalChargeCurrency || 'AMD' }}</span>
          </div>
        </div>

        <!-- AMD Equivalent -->
        <div class="p-3 rounded-2xl bg-slate-50/80 border border-slate-200/80">
          <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {{ t('payments.additionalCharge.amdEquivalent') }}
          </span>
          <div class="mt-1 font-extrabold text-sm text-slate-900">
            {{ formatMoney(displayedAdditionalChargeAMD, 'AMD') }}
            <span class="text-xs font-bold text-slate-500 ml-0.5">AMD</span>
          </div>
        </div>

        <!-- Updated Total Order Price -->
        <!-- <div class="p-3 rounded-2xl bg-slate-50/80 border border-slate-200/80">
          <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {{ t('payments.additionalCharge.updatedTotal') }}
          </span>
          <div class="mt-1 font-extrabold text-sm text-slate-900">
            {{ formatMoney(displayedTotalPrice, 'AMD') }}
            <span class="text-xs font-bold text-slate-500 ml-0.5">AMD</span>
          </div>
        </div> -->

        <!-- Remaining Balance -->
        <!-- <div class="p-3 rounded-2xl bg-primary/5 border border-primary/20">
          <span class="text-[10px] font-bold text-primary uppercase tracking-wider block">
            {{ t('payments.additionalCharge.remainingBalance') }}
          </span>
          <div class="mt-1 font-extrabold text-sm text-primary">
            {{ formatMoney(displayedRemainingBalance, 'AMD') }}
            <span class="text-xs font-bold text-primary/70 ml-0.5">AMD</span>
          </div>
        </div> -->
      </div>

      <div
        v-else
        class="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/70 text-xs font-medium text-slate-500"
      >
        {{ t('payments.additionalCharge.none') }}
      </div>
    </div>

    <!-- ── Payment History (when payments exist) ─────────────────────── -->
    <div v-if="allPayments.length > 0" class="pt-3 border-t border-slate-100 space-y-2.5">
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold text-slate-800 uppercase tracking-wider">
          {{ t('payments.history.title') }}
        </h3>
        <span class="text-[11px] text-slate-400 font-medium">
          {{ allPayments.length }} {{ t('payments.history.count') }}
        </span>
      </div>

      <div class="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
        <div
          v-for="payment in allPayments"
          :key="payment.id"
          class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs"
        >
          <div class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span class="font-extrabold text-slate-800">
              {{ formatMoney(payment.amount, payment.currency) }} {{ payment.currency }}
            </span>
            <span v-if="payment.currency === 'RUB' && orderRate" class="text-[11px] font-medium text-slate-400">
              (≈ {{ formatMoney(roundCurrencyAmount(Number(payment.amount) * orderRate, 'AMD'), 'AMD') }} AMD)
            </span>
            <span v-else-if="payment.currency === 'AMD' && orderRate" class="text-[11px] font-medium text-slate-400">
              (≈ {{ formatMoney(roundCurrencyAmount(Number(payment.amount) / orderRate, 'RUB'), 'RUB') }} RUB)
            </span>
          </div>
          <span class="text-[11px] font-medium text-slate-400">
            {{ formatDate(payment.createdAt) }}
          </span>
        </div>
      </div>
    </div>

    <!-- ── Fully Paid Completed Notice ────────────────────────────────── -->
    <div
      v-if="isFullyPaid"
      class="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-900 animate-fade-in"
    >
      <div class="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-600 flex items-center justify-center shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <p class="text-xs sm:text-sm font-semibold text-emerald-800">
        {{ t('payments.status.paidNotice') }}
      </p>
    </div>

    <!-- ── Payment Registration Controls (Admin/Operator Only) ────────── -->
    <div
      v-if="canRegisterPayment && !isFullyPaid"
      class="pt-3 border-t border-slate-100 space-y-3.5"
    >
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold text-slate-800 uppercase tracking-wider">
          {{ t('payments.register.title') }}
        </h3>
        <span class="text-[11px] text-slate-400 font-medium">
          {{ t('payments.register.subtitle') }}
        </span>
      </div>

      <!-- Feedback Alerts -->
      <AlertBanner v-if="errorMessage" :message="errorMessage" />
      <SuccessBanner v-if="successMessage" :message="successMessage" />

      <!-- Payment Form -->
      <form @submit.prevent="handleSubmitPayment" class="space-y-3.5" novalidate>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <!-- Currency Toggle / Selector -->
          <div class="space-y-1.5">
            <label class="block text-xs font-bold uppercase tracking-wider text-primary/90">
              {{ t('payments.register.currency') }}
              <span class="text-tertiary ml-0.5 font-bold">*</span>
            </label>
            <div class="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl border border-slate-200/80 gap-1">
              <button
                type="button"
                :disabled="isSubmitting"
                class="py-2.5 px-3 rounded-xl text-xs font-bold transition-all select-none focus:outline-none disabled:cursor-not-allowed cursor-pointer"
                :class="selectedCurrency === 'AMD' ? 'bg-primary text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'"
                @click="setCurrency('AMD')"
              >
                AMD
              </button>
              <button
                type="button"
                :disabled="isSubmitting"
                class="py-2.5 px-3 rounded-xl text-xs font-bold transition-all select-none focus:outline-none disabled:cursor-not-allowed cursor-pointer"
                :class="selectedCurrency === 'RUB' ? 'bg-primary text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'"
                @click="setCurrency('RUB')"
              >
                RUB
              </button>
            </div>
          </div>

          <!-- Amount Input -->
          <div class="sm:col-span-2 space-y-1.5">
            <label for="payment-amount" class="block text-xs font-bold uppercase tracking-wider text-primary/90">
              {{ t('payments.register.amount') }}
              <span class="text-tertiary ml-0.5 font-bold">*</span>
            </label>
            <div class="relative group">
              <input
                id="payment-amount"
                v-model="amount"
                type="number"
                step="any"
                min="0.01"
                :placeholder="t('payments.register.amountPlaceholder')"
                :disabled="isSubmitting"
                @input="clearFieldError"
                class="w-full py-3 px-4 pr-16 text-sm font-semibold transition-all duration-200 outline-none rounded-2xl text-slate-900 placeholder:text-slate-400 shadow-xs focus:ring-4 focus:ring-primary/10 disabled:opacity-60 disabled:cursor-not-allowed bg-white"
                :class="[
                  amountError
                    ? 'border-2 border-tertiary/80 bg-red-50/40 text-tertiary focus:border-tertiary'
                    : 'border border-slate-300 hover:border-slate-400 focus:border-primary'
                ]"
              />
              <div class="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                  {{ selectedCurrency }}
                </span>
              </div>
            </div>
            <!-- Validation Error -->
            <p v-if="amountError" class="text-xs text-tertiary font-semibold flex items-center gap-1.5 mt-1 animate-fade-in">
              <svg class="w-3.5 h-3.5 shrink-0 text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{{ amountError }}</span>
            </p>
          </div>
        </div>

        <!-- Submit Button -->
        <div class="flex justify-end pt-1">
          <BaseButton
            type="submit"
            variant="primary"
            size="md"
            :loading="isSubmitting"
            :disabled="isSubmitting"
          >
            <svg v-if="!isSubmitting" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>
              {{ isSubmitting ? t('payments.register.submitting') : t('payments.register.submit') }}
            </span>
          </BaseButton>
        </div>
      </form>
    </div>

    <!-- ── Add / Edit Additional Charge Modal (Admin/Operator Only) ───── -->
    <Transition name="fade-modal">
      <div
        v-if="canRegisterPayment && isAdditionalChargeModalOpen"
        class="popup fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto"
        @click.self="closeAdditionalChargeModal"
      >
        <div class="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 transform transition-all animate-scale-up my-8 space-y-5">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-lg font-extrabold text-slate-900">
                {{ hasAdditionalCharge ? t('payments.additionalCharge.editTitle') : t('payments.additionalCharge.addTitle') }}
              </h3>
              <p class="text-xs text-slate-500 font-medium mt-1">
                {{ t('payments.additionalCharge.modalSubtitle') }}
              </p>
            </div>
            <button
              type="button"
              :disabled="isSubmittingAdditionalCharge"
              @click="closeAdditionalChargeModal"
              class="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <AlertBanner v-if="additionalChargeApiError" :message="additionalChargeApiError" />

          <form @submit.prevent="handleSubmitAdditionalCharge" class="space-y-4" novalidate>
            <!-- Currency Selector -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold uppercase tracking-wider text-primary/90">
                {{ t('payments.additionalCharge.currency') }}
                <span class="text-tertiary ml-0.5 font-bold">*</span>
              </label>
              <div class="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl border border-slate-200/80 gap-1">
                <button
                  type="button"
                  :disabled="isSubmittingAdditionalCharge"
                  class="py-2.5 px-3 rounded-xl text-xs font-bold transition-all select-none focus:outline-none disabled:cursor-not-allowed cursor-pointer"
                  :class="additionalChargeCurrency === 'AMD' ? 'bg-primary text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'"
                  @click="setAdditionalChargeCurrency('AMD')"
                >
                  AMD
                </button>
                <button
                  type="button"
                  :disabled="isSubmittingAdditionalCharge"
                  class="py-2.5 px-3 rounded-xl text-xs font-bold transition-all select-none focus:outline-none disabled:cursor-not-allowed cursor-pointer"
                  :class="additionalChargeCurrency === 'RUB' ? 'bg-primary text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'"
                  @click="setAdditionalChargeCurrency('RUB')"
                >
                  RUB
                </button>
              </div>
            </div>

            <!-- Amount Input -->
            <div class="space-y-1.5">
              <label for="additional-charge-amount" class="block text-xs font-bold uppercase tracking-wider text-primary/90">
                {{ t('payments.additionalCharge.amount') }}
                <span class="text-tertiary ml-0.5 font-bold">*</span>
              </label>
              <div class="relative group">
                <input
                  id="additional-charge-amount"
                  v-model="additionalChargeAmount"
                  type="number"
                  step="any"
                  min="0"
                  :placeholder="t('payments.additionalCharge.amountPlaceholder')"
                  :disabled="isSubmittingAdditionalCharge"
                  @input="clearAdditionalChargeErrors"
                  class="w-full py-3 px-4 pr-16 text-sm font-semibold transition-all duration-200 outline-none rounded-2xl text-slate-900 placeholder:text-slate-400 shadow-xs focus:ring-4 focus:ring-primary/10 disabled:opacity-60 disabled:cursor-not-allowed bg-white"
                  :class="[
                    additionalChargeAmountError
                      ? 'border-2 border-tertiary/80 bg-red-50/40 text-tertiary focus:border-tertiary'
                      : 'border border-slate-300 hover:border-slate-400 focus:border-primary'
                  ]"
                />
                <div class="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                  <span class="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                    {{ additionalChargeCurrency }}
                  </span>
                </div>
              </div>
              <p v-if="additionalChargeAmountError" class="text-xs text-tertiary font-semibold flex items-center gap-1.5 mt-1 animate-fade-in">
                <svg class="w-3.5 h-3.5 shrink-0 text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>{{ additionalChargeAmountError }}</span>
              </p>
            </div>

            <!-- Modal Actions -->
            <div class="flex items-center justify-end gap-3 pt-2">
              <BaseButton
                type="button"
                variant="outline"
                size="md"
                :block="false"
                :disabled="isSubmittingAdditionalCharge"
                @click="closeAdditionalChargeModal"
              >
                {{ t('payments.additionalCharge.cancel') }}
              </BaseButton>
              <BaseButton
                type="submit"
                variant="primary"
                size="md"
                :block="false"
                :loading="isSubmittingAdditionalCharge"
                :disabled="isSubmittingAdditionalCharge"
              >
                {{ isSubmittingAdditionalCharge ? t('payments.additionalCharge.submitting') : t('payments.additionalCharge.submit') }}
              </BaseButton>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useAuth } from '~/composables/useAuth'
import { ordersService } from '~/services/orders.service'
import BaseBadge, { type BadgeVariant } from '~/components/ui/BaseBadge.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import SuccessBanner from '~/components/ui/SuccessBanner.vue'
import { roundCurrencyAmount, formatCurrencyAmount } from '~/utils/currency'
import type {
  Order,
  Payment,
  PaymentSummary,
  PaymentStatus,
  CreatePaymentResponse,
  SetAdditionalChargeResponse
} from '~/types/order'

interface Props {
  order: Order
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'updated', response: CreatePaymentResponse): void
}>()

const { t, currentLanguage } = useI18n()
const { user } = useAuth()

// ─── Reactive State ─────────────────────────────────────────────────────────
const amount = ref<string>('')
const selectedCurrency = ref<'AMD' | 'RUB'>('AMD')
const isSubmitting = ref<boolean>(false)
const amountError = ref<string | null>(null)
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const internalSummary = ref<PaymentSummary | null>(null)
const localPayments = ref<Payment[]>([])
const localOrder = ref<Order | null>(null)
const additionalChargeResult = ref<SetAdditionalChargeResponse | null>(null)

// ─── Additional Charge Modal State ──────────────────────────────────────────
const isAdditionalChargeModalOpen = ref(false)
const additionalChargeAmount = ref<string>('')
const additionalChargeCurrency = ref<'AMD' | 'RUB'>('AMD')
const isSubmittingAdditionalCharge = ref(false)
const additionalChargeAmountError = ref<string | null>(null)
const additionalChargeApiError = ref<string | null>(null)
const additionalChargeSuccess = ref<string | null>(null)

watch(
  () => props.order,
  (newOrder) => {
    localOrder.value = newOrder
  },
  { immediate: true }
)

// Synchronize local payments from props.order.payments
watch(
  () => props.order.payments,
  (newPayments) => {
    if (newPayments && Array.isArray(newPayments)) {
      localPayments.value = [...newPayments]
    }
  },
  { immediate: true }
)

const allPayments = computed<Payment[]>(() => {
  return localPayments.value
})

// ─── Role Authorization ─────────────────────────────────────────────────────
const canRegisterPayment = computed<boolean>(() => {
  const role = user.value?.role?.toUpperCase()
  return role === 'ADMIN' || role === 'OPERATOR'
})

// ─── Order Exchange Rate ────────────────────────────────────────────────────
const orderRate = computed<number | null>(() => {
  const r = props.order.rate
  return r && Number(r) > 0 ? Number(r) : null
})

const hasRubRate = computed<boolean>(() => {
  return orderRate.value !== null
})

// ─── Payment Summary Derivation ─────────────────────────────────────────────
const currentSummary = computed<PaymentSummary>(() => {
  if (internalSummary.value) {
    return internalSummary.value
  }
  if (effectiveOrder.value.paymentSummary) {
    return effectiveOrder.value.paymentSummary
  }

  const totalAMD = roundCurrencyAmount(
    effectiveOrder.value.totalPrice ?? effectiveOrder.value.price ?? 0,
    'AMD'
  )
  const paidAMD = roundCurrencyAmount(effectiveOrder.value.totalPaid ?? 0, 'AMD')
  const remainingAMD = roundCurrencyAmount(
    effectiveOrder.value.remainingBalance ?? Math.max(0, totalAMD - paidAMD),
    'AMD'
  )
  const rate = orderRate.value

  const remainingRUB = rate && remainingAMD > 0
    ? roundCurrencyAmount(remainingAMD / rate, 'RUB').toFixed(2)
    : '0.00'

  let paymentStatus: PaymentStatus = 'UNPAID'
  if (remainingAMD <= 0) {
    paymentStatus = 'PAID'
  } else if (paidAMD > 0) {
    paymentStatus = 'PARTIALLY_PAID'
  }

  return {
    orderTotalAMD: totalAMD.toFixed(2),
    totalPaidAMD: paidAMD.toFixed(2),
    remainingAMD: remainingAMD.toFixed(2),
    remainingRUB,
    paymentStatus
  }
})

// ─── RUB Equivalents for Order Total and Total Paid ─────────────────────────
const orderTotalRUB = computed<number | null>(() => {
  if (!orderRate.value) return null
  const totalAMD = Number(currentSummary.value.orderTotalAMD)
  if (isNaN(totalAMD) || totalAMD <= 0) return 0
  return roundCurrencyAmount(totalAMD / orderRate.value, 'RUB')
})

const totalPaidRUB = computed<number | null>(() => {
  if (!orderRate.value) return null
  const paidAMD = Number(currentSummary.value.totalPaidAMD)
  if (isNaN(paidAMD) || paidAMD <= 0) return 0
  return roundCurrencyAmount(paidAMD / orderRate.value, 'RUB')
})

const isFullyPaid = computed<boolean>(() => {
  return currentSummary.value.paymentStatus === 'PAID' || Number(currentSummary.value.remainingAMD) <= 0
})

const hasRubRemaining = computed<boolean>(() => {
  if (!hasRubRate.value) return false
  const rub = Number(currentSummary.value.remainingRUB)
  return !isNaN(rub) && (rub > 0 || isFullyPaid.value)
})

// ─── Badge Styling ──────────────────────────────────────────────────────────
const statusBadgeVariant = computed<BadgeVariant>(() => {
  switch (currentSummary.value.paymentStatus) {
    case 'PAID':
      return 'success'
    case 'PARTIALLY_PAID':
      return 'warning'
    case 'UNPAID':
    default:
      return 'danger'
  }
})

const statusDotClass = computed<string>(() => {
  switch (currentSummary.value.paymentStatus) {
    case 'PAID':
      return 'bg-emerald-500'
    case 'PARTIALLY_PAID':
      return 'bg-amber-500'
    case 'UNPAID':
    default:
      return 'bg-rose-500'
  }
})

const statusBadgeLabel = computed<string>(() => {
  const status = currentSummary.value.paymentStatus || 'UNPAID'
  return t(`payments.status.${status}`)
})

// ─── Helpers ────────────────────────────────────────────────────────────────
function formatMoney(value: string | number | null | undefined, currency: 'AMD' | 'RUB' = 'AMD'): string {
  if (value === null || value === undefined || value === '') return '0'
  return formatCurrencyAmount(value, currency, false)
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString(
    currentLanguage.value === 'hy' ? 'hy-AM' : currentLanguage.value === 'ru' ? 'ru-RU' : 'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }
  )
}

function setCurrency(cur: 'AMD' | 'RUB') {
  selectedCurrency.value = cur
  clearFieldError()
}

function clearFieldError() {
  amountError.value = null
  errorMessage.value = null
}

function extractErrorCode(err: any): string | null {
  const data = err?.data || err?.response?._data
  if (data?.error && typeof data.error === 'string') {
    return data.error
  }
  if (data?.code && typeof data.code === 'string') {
    return data.code
  }
  if (data?.message && typeof data.message === 'string') {
    return data.message
  }
  return null
}

function getLocalizedPaymentError(code: string | null): string {
  if (!code) return t('payments.errors.UNKNOWN_ERROR')
  const validCodes = [
    'ORDER_NOT_FOUND',
    'INVALID_PAYMENT_AMOUNT',
    'UNSUPPORTED_PAYMENT_CURRENCY',
    'PAYMENT_EXCEEDS_REMAINING_BALANCE',
    'PAYMENT_ALREADY_COMPLETED',
    'ORDER_RATE_NOT_AVAILABLE',
    'INVALID_ADDITIONAL_CHARGE_AMOUNT',
    'ADDITIONAL_CHARGE_CURRENCY_REQUIRED',
    'UNSUPPORTED_ADDITIONAL_CHARGE_CURRENCY'
  ]
  if (validCodes.includes(code)) {
    return t(`payments.errors.${code}`)
  }
  return t('payments.errors.UNKNOWN_ERROR')
}

// ─── Additional Charge Derived State & Actions ──────────────────────────────
const effectiveOrder = computed<Order>(() => localOrder.value || props.order)

const displayedAdditionalCharge = computed<number>(() => {
  const raw = additionalChargeResult.value?.additionalCharge ?? effectiveOrder.value.additionalCharge ?? 0
  const n = Number(raw)
  return Number.isFinite(n) ? n : 0
})

const displayedAdditionalChargeCurrency = computed<'AMD' | 'RUB' | null>(() => {
  return additionalChargeResult.value?.additionalChargeCurrency ?? effectiveOrder.value.additionalChargeCurrency ?? null
})

const displayedAdditionalChargeAMD = computed<number>(() => {
  if (additionalChargeResult.value?.additionalChargeAMD !== undefined) {
    return Number(additionalChargeResult.value.additionalChargeAMD) || 0
  }
  if (effectiveOrder.value.additionalChargeAMD !== undefined && effectiveOrder.value.additionalChargeAMD !== null) {
    return Number(effectiveOrder.value.additionalChargeAMD) || 0
  }
  if (displayedAdditionalChargeCurrency.value === 'AMD') {
    return displayedAdditionalCharge.value
  }
  return 0
})

const hasAdditionalCharge = computed<boolean>(() => displayedAdditionalCharge.value > 0)

const displayedTotalPrice = computed<string>(() => {
  return additionalChargeResult.value?.totalPrice ?? currentSummary.value.orderTotalAMD
})

const displayedRemainingBalance = computed<string>(() => {
  return additionalChargeResult.value?.remainingBalance ?? currentSummary.value.remainingAMD
})

function openAdditionalChargeModal() {
  if (!canRegisterPayment.value) return
  additionalChargeAmount.value = hasAdditionalCharge.value ? String(displayedAdditionalCharge.value) : ''
  additionalChargeCurrency.value = displayedAdditionalChargeCurrency.value || 'AMD'
  additionalChargeAmountError.value = null
  additionalChargeApiError.value = null
  isAdditionalChargeModalOpen.value = true
}

function closeAdditionalChargeModal() {
  if (isSubmittingAdditionalCharge.value) return
  isAdditionalChargeModalOpen.value = false
  additionalChargeAmountError.value = null
  additionalChargeApiError.value = null
}

function setAdditionalChargeCurrency(cur: 'AMD' | 'RUB') {
  additionalChargeCurrency.value = cur
  clearAdditionalChargeErrors()
}

function clearAdditionalChargeErrors() {
  additionalChargeAmountError.value = null
  additionalChargeApiError.value = null
}

const handleSubmitAdditionalCharge = async () => {
  if (isSubmittingAdditionalCharge.value || !canRegisterPayment.value) return

  additionalChargeAmountError.value = null
  additionalChargeApiError.value = null
  additionalChargeSuccess.value = null

  const trimmed = `${additionalChargeAmount.value}`.trim()
  if (!trimmed || isNaN(Number(trimmed))) {
    additionalChargeAmountError.value = t('payments.additionalCharge.errAmountRequired')
    return
  }

  const numericAmount = Number(trimmed)
  if (numericAmount < 0) {
    additionalChargeAmountError.value = t('payments.additionalCharge.errAmountNonNegative')
    return
  }

  try {
    isSubmittingAdditionalCharge.value = true
    const response = await ordersService.setAdditionalCharge(props.order.id, {
      amount: numericAmount,
      currency: additionalChargeCurrency.value
    })

    additionalChargeResult.value = response
    internalSummary.value = {
      ...currentSummary.value,
      orderTotalAMD: response.totalPrice,
      remainingAMD: response.remainingBalance
    }

    // Refresh full order/payment summary from backend
    try {
      const refreshedOrder = await ordersService.getOrder(props.order.id)
      localOrder.value = refreshedOrder
      additionalChargeResult.value = null
      internalSummary.value = refreshedOrder?.paymentSummary ?? null
      if (refreshedOrder?.payments) {
        localPayments.value = [...refreshedOrder.payments]
      }
      if (refreshedOrder?.paymentSummary) {
        emit('updated', {
          id: '',
          orderId: refreshedOrder.id,
          amount: response.additionalCharge,
          currency: response.additionalChargeCurrency || 'AMD',
          createdById: '',
          createdAt: new Date().toISOString(),
          paymentSummary: refreshedOrder.paymentSummary
        })
      }
    } catch {
      // Keep backend-calculated response values if order refresh fails
    }

    isAdditionalChargeModalOpen.value = false
    additionalChargeSuccess.value = t('payments.additionalCharge.success')
    setTimeout(() => {
      additionalChargeSuccess.value = null
    }, 4000)
  } catch (err: any) {
    const code = extractErrorCode(err)
    additionalChargeApiError.value = code
      ? getLocalizedPaymentError(code)
      : t('payments.additionalCharge.saveError')
  } finally {
    isSubmittingAdditionalCharge.value = false
  }
}

// ─── Form Submission ────────────────────────────────────────────────────────
const handleSubmitPayment = async () => {
  if (isSubmitting.value) return
  amountError.value = null
  errorMessage.value = null
  successMessage.value = null

  // 1. Check order is not already paid
  if (isFullyPaid.value) {
    amountError.value = t('payments.validation.orderAlreadyPaid')
    return
  }

  // 2. Validate amount presence & positive number
  const trimmed = `${amount.value}`?.trim();
  if (!trimmed || isNaN(Number(trimmed))) {
    amountError.value = t('payments.validation.amountRequired')
    return
  }

  const numericAmount = Number(trimmed)
  if (numericAmount <= 0) {
    amountError.value = t('payments.validation.amountPositive')
    return
  }

  // 3. Validate against remaining balance
  if (selectedCurrency.value === 'AMD') {
    const remainingAMD = roundCurrencyAmount(currentSummary.value.remainingAMD, 'AMD')
    const roundedInput = roundCurrencyAmount(numericAmount, 'AMD')
    if (remainingAMD > 0 && roundedInput > remainingAMD) {
      amountError.value = t('payments.validation.exceedsRemaining')
      return
    }
  } else if (selectedCurrency.value === 'RUB') {
    const remainingRUB = roundCurrencyAmount(currentSummary.value.remainingRUB, 'RUB')
    const roundedInput = roundCurrencyAmount(numericAmount, 'RUB')
    if (remainingRUB > 0 && roundedInput > remainingRUB) {
      amountError.value = t('payments.validation.exceedsRemaining')
      return
    }
  }

  // 4. Send request
  try {
    isSubmitting.value = true
    const response = await ordersService.createPayment(props.order.id, {
      amount: numericAmount,
      currency: selectedCurrency.value
    })

    if (response?.paymentSummary) {
      internalSummary.value = response.paymentSummary
    }

    if (response?.id) {
      localPayments.value.unshift({
        id: response.id,
        orderId: response.orderId,
        amount: response.amount,
        currency: response.currency,
        createdById: response.createdById,
        createdAt: response.createdAt,
        paymentSummary: response.paymentSummary
      })
    }

    successMessage.value = t('payments.register.success')
    amount.value = ''

    emit('updated', response)
  } catch (err: any) {
    const code = extractErrorCode(err)
    errorMessage.value = getLocalizedPaymentError(code)
  } finally {
    isSubmitting.value = false
  }
}
</script>
