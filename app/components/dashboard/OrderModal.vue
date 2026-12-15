<template>
  <Transition name="fade-modal">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[60] flex items-center justify-center !mt-0 p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm"
      @click.self="handleClose"
    >
      <div
        class="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-100 transform transition-all animate-scale-up flex flex-col max-h-[calc(100vh-70px)] overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        <!-- Modal Header (Fixed at Top) -->
        <div class="px-4 sm:px-6 py-3 sm:py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
          <div>
            <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {{ isEditing ? (canEditAllDetails ? t('orders.editOrder') : t('orders.editReceiver')) : t('orders.addOrder') }}
            </h3>
            <p class="text-[11px] sm:text-xs text-slate-500 font-medium leading-normal mt-0.5">
              {{ isEditing ? (canEditAllDetails ? t('orders.editOrderSubtitle') : t('orders.editReceiverSubtitle')) : t('orders.addOrderSubtitle') }}
            </p>
          </div>
          <button
            type="button"
            @click="handleClose"
            :disabled="isSubmitting"
            class="min-h-[36px] min-w-[36px] p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :aria-label="t('orders.cancel')"
          >
            <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Form (Wraps Scrollable Body + Fixed Footer) -->
        <form @submit.prevent="handleSubmit" novalidate class="flex flex-col flex-1 min-h-0 overflow-hidden">
          <!-- Scrollable Body Area -->
          <div class="px-4 sm:px-6 py-3.5 sm:py-4 space-y-3 sm:space-y-3.5 flex-1 overflow-y-auto overscroll-contain">
            <!-- Status notice when order is in a non-registered status -->
            <div v-if="isEditing && !canEditAllDetails" class="p-2.5 sm:p-3 bg-amber-50/90 border border-amber-200/90 rounded-xl sm:rounded-2xl flex items-start gap-2.5">
              <div class="p-1 bg-amber-100 rounded-lg text-amber-700 shrink-0 mt-0.5">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div class="text-xs text-amber-900 leading-relaxed font-medium">
                {{ t('orders.restrictedNotice').replace('{status}', props.order?.status ? t(`orders.status.${props.order.status}`) : '') }}
              </div>
            </div>

            <!-- Error Banner -->
            <AlertBanner v-if="error" :message="error" />

            <!-- ── Recipient Section ─────────────────────────────────────── -->
            <OrderRecipientSelect
              v-model:recipient-type="form.recipientType"
              v-model:receiver-id="form.receiverId"
              :options="receiverOptions"
              :loading="receiversLoading"
              :disabled="isSubmitting"
              :error="errors.receiverId"
            />

            <!-- ── Offices Section ──────────────────────────────────────── -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <BaseSelect
                id="orderFromOfficeId"
                v-model="form.fromOfficeId"
                :label="t('orders.fromOffice')"
                :placeholder="t('orders.fromOfficePlaceholder')"
                :options="officeOptions"
                :required="canEditAllDetails"
                :error="errors.fromOfficeId"
                :disabled="isSubmitting || officesLoading || !canEditAllDetails"
              />

              <BaseSelect
                id="orderToOfficeId"
                v-model="form.toOfficeId"
                :label="t('orders.toOffice')"
                :placeholder="t('orders.toOfficePlaceholder')"
                :options="destinationOfficeOptions"
                :required="canEditAllDetails"
                :error="errors.toOfficeId"
                :disabled="isSubmitting || officesLoading || !canEditAllDetails"
              />
            </div>

            <!-- ── Other City Notice ────────────────────────────────────── -->
            <OtherCityNotice @navigate="handleClose" />

            <!-- ── Route Tariff Display ─────────────────────────────────── -->
            <OrderRouteTariffDisplay
              v-if="hasSelectedRoute"
              :tariff="routeTariff"
              :estimated-price="effectiveEstimatedPrice"
              :loading="isRouteTariffLoading"
              :is-missing="isRouteTariffMissing && !effectiveEstimatedPrice"
              :error="routeTariffError"
              :route-label="selectedRouteLabel"
              :format-price="formatPrice"
              :is-locked="isLockedTariff"
              :tariff-rate-at-booking="props.order?.tariffRateAtBooking ? Number(props.order?.tariffRateAtBooking) : null"
              @retry="loadTariffForCurrentRoute(true)"
            />

            <!-- ── Flight Schedule Selection ─────────────────────────────── -->
            <FlightScheduleSelector
              v-if="canEditAllDetails"
              v-model="form.flightScheduleId"
              :from-office-id="form.fromOfficeId"
              :to-office-id="form.toOfficeId"
              :existing-schedule-date="props.order?.flightSchedule?.date ?? null"
              :disabled="isSubmitting"
            />

            <!-- ── Dynamic Package List Section ───────────────────────────── -->
            <div class="space-y-3">
              <!-- Header: Title, Total Package Count, and + Add Package Button -->
              <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="text-xs font-bold uppercase tracking-wider text-primary/90">
                    {{ t('orders.dimensions') }}
                    <span class="text-slate-400 normal-case font-normal ml-1">(cm / kg)</span>
                  </p>
                  <!-- Total Package Count dynamically from packages.length -->
                  <span
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20"
                    :title="t('orders.totalPackages')"
                  >
                    <svg class="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <span>{{ form.packages.length }} {{ form.packages.length === 1 ? (t('orders.package') || 'package') : (t('orders.pieces') || 'packages') }}</span>
                  </span>
                </div>

                <!-- Add Package Button -->
                <button
                  type="button"
                  @click="addPackage"
                  :disabled="isSubmitting || !canEditAllDetails"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-primary bg-primary/5 hover:bg-primary/10 border border-primary/25 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  :aria-label="t('orders.addPackage')"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>{{ t('orders.addPackage') }}</span>
                </button>
              </div>

              <!-- General packages error if any -->
              <p class="min-h-10 text-xs text-red-600 font-medium">
                {{ errors.packages || '\u00a0' }}
              </p>

              <!-- Package Rows List -->
              <div class="space-y-2.5">
                <div
                  v-for="(pkg, index) in form.packages"
                  :key="index"
                  class="p-3 bg-slate-50/80 border border-slate-200/90 rounded-xl sm:rounded-2xl space-y-2 transition-all hover:border-slate-300"
                >
                  <!-- Package Row Header -->
                  <div class="flex items-center justify-between">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shadow-2xs">
                        {{ index + 1 }}
                      </span>
                      <span class="text-xs font-bold text-slate-800">
                        {{ t('orders.package') || 'Package' }} #{{ index + 1 }}
                      </span>
                      <!-- Live Calculated winnerWeight inside package row -->
                      <div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20">
                        <span class="text-[10px] text-slate-500 font-normal">{{ t('orders.winnerWeight') }}:</span>
                        <span class="font-bold">{{ getPackageWinnerWeight(pkg).toFixed(2) }} kg</span>
                      </div>
                    </div>

                    <!-- Remove package trash icon button -->
                    <button
                      type="button"
                      @click="removePackage(index)"
                      :disabled="form.packages.length <= 1 || isSubmitting || !canEditAllDetails"
                      class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      :title="t('orders.removePackage')"
                      :aria-label="t('orders.removePackage')"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  <!-- 4-col inputs: weight, length, width, height -->
                  <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 items-end">
                    <BaseInput
                      :id="`package-${index}-weight`"
                      v-model="pkg.weight"
                      type="number"
                      min="0"
                      step="any"
                      :label="t('orders.weight')"
                      :placeholder="t('orders.weightPlaceholder')"
                      :required="canEditAllDetails"
                      :error="errors[`package_${index}_weight`]"
                      :disabled="isSubmitting || !canEditAllDetails"
                    />
                    <BaseInput
                      :id="`package-${index}-length`"
                      v-model="pkg.length"
                      type="number"
                      min="0"
                      step="any"
                      :label="t('orders.length')"
                      :placeholder="t('orders.lengthPlaceholder')"
                      :required="canEditAllDetails"
                      :error="errors[`package_${index}_length`]"
                      :disabled="isSubmitting || !canEditAllDetails"
                    />
                    <BaseInput
                      :id="`package-${index}-width`"
                      v-model="pkg.width"
                      type="number"
                      min="0"
                      step="any"
                      :label="t('orders.width')"
                      :placeholder="t('orders.widthPlaceholder')"
                      :required="canEditAllDetails"
                      :error="errors[`package_${index}_width`]"
                      :disabled="isSubmitting || !canEditAllDetails"
                    />
                    <BaseInput
                      :id="`package-${index}-height`"
                      v-model="pkg.height"
                      type="number"
                      min="0"
                      step="any"
                      :label="t('orders.height')"
                      :placeholder="t('orders.heightPlaceholder')"
                      :required="canEditAllDetails"
                      :error="errors[`package_${index}_height`]"
                      :disabled="isSubmitting || !canEditAllDetails"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- ── Order Price Calculation Card ────────────────────────── -->
            <OrderPriceCalculationCard
              :loading="isRouteTariffLoading || isSettingsLoading"
              :has-route="Boolean(form.fromOfficeId && form.toOfficeId)"
              :is-route-tariff-missing="isRouteTariffMissing && !effectiveEstimatedPrice"
              :numeric-weight="numericWeight"
              :volumetric-weight="volumetricWeight"
              :chargeable-weight="chargeableWeight"
              :billable-weight="billableWeight"
              :is-volumetric-larger="isVolumetricLarger"
              :tariff-price-per-kg="tariffPricePerKg"
              :minimum-price="minimumPrice"
              :calculated-order-price="calculatedOrderPrice"
              :format-price="formatPrice"
              :is-locked="isLockedTariff"
              :tariff-rate-at-booking="props.order?.tariffRateAtBooking ? Number(props.order?.tariffRateAtBooking) : null"
              :exchange-rate="exchangeRate"
            />

            <!-- ── Dynamic Products List Section ───────────────────────────── -->
            <div class="space-y-3">
              <!-- Header: Title, Total Products Count, and + Add Product Button -->
              <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="text-xs font-bold uppercase tracking-wider text-primary/90">
                    {{ t('orders.products') || 'Products' }}
                  </p>
                  <!-- Total Products Count dynamically from products.length -->
                  <span
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20"
                    :title="t('orders.totalProducts')"
                  >
                    <svg class="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span>{{ form.products.length }} {{ form.products.length === 1 ? (t('orders.product') || 'product') : (t('orders.products') || 'products') }}</span>
                  </span>
                </div>

                <!-- Add Product Button -->
                <button
                  type="button"
                  @click="addProduct"
                  :disabled="isSubmitting || !canEditAllDetails"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-primary bg-primary/5 hover:bg-primary/10 border border-primary/25 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  :aria-label="t('orders.addProduct')"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>{{ t('orders.addProduct') }}</span>
                </button>
              </div>

              <!-- General products error if any -->
              <p class="min-h-10 text-xs text-red-600 font-medium">
                {{ errors.products || '\u00a0' }}
              </p>

              <!-- Currency Selector (Applies to all products in order, optional) -->
              <div class="p-2.5 sm:p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <label for="orderCurrency" class="block text-xs font-bold text-slate-800">
                    {{ t('orders.currency') }}
                    <span class="text-slate-400 font-normal text-[11px] ml-1">({{ t('orders.invoiceOptional') || 'optional' }})</span>
                  </label>
                  <p class="text-[11px] text-slate-500 mt-0.5">
                    {{ t('orders.currencyAppliesToAll') || 'Applies to all product prices in this order' }}
                  </p>
                </div>
                <div class="w-full sm:w-48 shrink-0">
                  <BaseSelect
                    id="orderCurrency"
                    v-model="form.currency"
                    :placeholder="t('orders.currencyPlaceholder')"
                    :options="currencyOptions"
                    :required="false"
                    :error="errors.currency"
                    :disabled="isSubmitting || !canEditAllDetails"
                  />
                </div>
              </div>

              <!-- Product Rows List -->
              <div class="space-y-2.5">
                <div
                  v-for="(product, index) in form.products"
                  :key="index"
                  class="p-3 bg-slate-50/80 border border-slate-200/90 rounded-xl sm:rounded-2xl space-y-2 transition-all hover:border-slate-300"
                >
                  <!-- Product Row Header -->
                  <div class="flex items-center justify-between">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shadow-2xs">
                        {{ index + 1 }}
                      </span>
                      <span class="text-xs font-bold text-slate-800">
                        {{ t('orders.product') || 'Product' }} #{{ index + 1 }}
                      </span>
                    </div>

                    <!-- Remove product trash icon button -->
                    <button
                      type="button"
                      @click="removeProduct(index)"
                      :disabled="form.products.length <= 1 || isSubmitting || !canEditAllDetails"
                      class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      :title="t('orders.removeProduct')"
                      :aria-label="t('orders.removeProduct')"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  <!-- 3 inputs: Name (required), Weight (required), Price (optional) -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end sm:gap-2.5">
                    <div class="sm:col-span-6">
                      <BaseInput
                        :id="`product-${index}-name`"
                        v-model="product.name"
                        type="text"
                        :label="t('orders.productItemName')"
                        :placeholder="t('orders.productItemNamePlaceholder')"
                        :required="canEditAllDetails"
                        :error="errors[`product_${index}_name`]"
                        :disabled="isSubmitting || !canEditAllDetails"
                      />
                    </div>
                    <div class="sm:col-span-3">
                      <BaseInput
                        :id="`product-${index}-weight`"
                        v-model="product.weight"
                        type="number"
                        min="0"
                        step="any"
                        :label="t('orders.productItemWeight')"
                        :placeholder="t('orders.weightPlaceholder')"
                        :required="canEditAllDetails"
                        :error="errors[`product_${index}_weight`]"
                        :disabled="isSubmitting || !canEditAllDetails"
                      />
                    </div>
                    <div class="sm:col-span-3">
                      <BaseInput
                        :id="`product-${index}-price`"
                        v-model="product.price"
                        type="number"
                        min="0"
                        step="any"
                        :label="t('orders.productItemPrice')"
                        :placeholder="t('orders.productPricePlaceholder')"
                        :error="errors[`product_${index}_price`]"
                        :disabled="isSubmitting || !canEditAllDetails"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Product Condition -->
            <div>
              <ProductConditionSwitch
                v-model="form.isNew"
                :disabled="isSubmitting || !canEditAllDetails"
                :required="canEditAllDetails"
              />
            </div>

            <!-- Market / Store Name (Required when isNew is true, optional when false) -->
            <BaseInput
              id="orderMarketName"
              v-model="form.marketName"
              :label="t('orders.marketName')"
              :placeholder="t('orders.marketNamePlaceholder')"
              :required="canEditAllDetails && form.isNew"
              :error="errors.marketName"
              :disabled="isSubmitting || !canEditAllDetails"
            >
              <template #icon>
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </template>
            </BaseInput>

            <!-- Invoice File Upload -->
            <OrderInvoiceUpload
              v-model="form.invoice"
              :existing-invoice-url="props.order?.invoiceUrl"
              :can-edit="canEditAllDetails"
              :disabled="isSubmitting"
            />
            
            <!-- Comment -->
            <BaseTextarea
              id="orderComment"
              v-model="form.comment"
              :label="t('orders.comment')"
              :placeholder="t('orders.commentPlaceholder')"
              :disabled="isSubmitting || !canEditAllDetails"
              :rows="2"
            />
          </div>

          <!-- ── Modal Footer (Fixed at Bottom) ────────────────────────── -->
          <div class="px-4 sm:px-6 py-2.5 sm:py-3 border-t border-slate-100 bg-slate-50/80 shrink-0 space-y-2.5">
            <!-- Agreement Checkbox -->
            <label class="flex items-start gap-2.5 cursor-pointer select-none group">
              <input
                id="orderAgreementCheckbox"
                v-model="isAgreed"
                type="checkbox"
                class="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/30 focus:ring-2 cursor-pointer transition-colors"
                :disabled="isSubmitting"
              />
              <span class="text-[11px] sm:text-xs text-slate-600 leading-snug">
                {{ t('orders.agreementPrefix') }}
                <NuxtLink
                  :to="localePath('/privacy')"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="font-semibold text-primary hover:text-primary-dark underline underline-offset-2 transition-colors inline-flex items-center gap-0.5"
                  @click.stop
                >
                  {{ t('orders.agreementPrivacy') }}
                </NuxtLink>
                {{ t('orders.agreementAnd') }}
                <NuxtLink
                  :to="localePath('/terms')"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="font-semibold text-primary hover:text-primary-dark underline underline-offset-2 transition-colors inline-flex items-center gap-0.5"
                  @click.stop
                >
                  {{ t('orders.agreementTerms') }}
                </NuxtLink>
                <span class="text-tertiary ml-0.5 font-bold">*</span>
              </span>
            </label>

            <!-- Buttons -->
            <div class="flex items-center justify-end gap-2.5">
              <BaseButton
                type="button"
                variant="outline"
                size="sm"
                :block="false"
                class="!min-h-[36px] !py-1.5 !px-4 text-xs"
                :disabled="isSubmitting"
                @click="handleClose"
              >
                {{ t('orders.cancel') }}
              </BaseButton>

              <BaseButton
                type="submit"
                variant="primary"
                size="sm"
                :block="false"
                class="!min-h-[36px] !py-1.5 !px-5 text-xs"
                :loading="isSubmitting"
                :disabled="isSubmitDisabled || !isAgreed"
              >
                {{ submitButtonText }}
              </BaseButton>
            </div>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import OtherCityNotice from '~/components/OtherCityNotice.vue'
import ProductConditionSwitch from '~/components/ui/ProductConditionSwitch.vue'
import OrderRecipientSelect from '~/components/dashboard/order/OrderRecipientSelect.vue'
import OrderRouteTariffDisplay from '~/components/dashboard/order/OrderRouteTariffDisplay.vue'
import OrderPriceCalculationCard from '~/components/dashboard/order/OrderPriceCalculationCard.vue'
import OrderInvoiceUpload from '~/components/dashboard/order/OrderInvoiceUpload.vue'
import FlightScheduleSelector from '~/components/dashboard/order/FlightScheduleSelector.vue'

import { useI18n } from '~/composables/useI18n'
import { useOffices } from '~/composables/useOffices'
import { useReceivers } from '~/composables/useReceivers'
import { useTariffs } from '~/composables/useTariffs'
import { useSystemSettings } from '~/composables/useSystemSettings'
import { useOrderForm } from '~/composables/useOrderForm'
import { useOrderCalculation } from '~/composables/useOrderCalculation'
import { calculatePackageWinnerWeight } from '~/utils/packageCalculator'
import { ordersService } from '~/services/orders.service'
import type { Order, CreateOrderPayload, UpdateOrderPayload } from '~/types/order'
import type { Country } from '~/types/office'

// ─── Props & Emits ─────────────────────────────────────────────────────────
const props = defineProps<{
  isOpen: boolean
  order?: Order | null
  isSubmitting?: boolean
  error?: string | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: CreateOrderPayload | UpdateOrderPayload): void
}>()

// ─── Composables ────────────────────────────────────────────────────────────
const localePath = useLocalePath()
const { t, currentLanguage } = useI18n()
const { offices, isLoading: officesLoading, fetchOffices } = useOffices()
const { receivers, isLoading: receiversLoading, fetchReceivers } = useReceivers()
const {
  routeTariff,
  isRouteTariffLoading,
  routeTariffError,
  isRouteTariffMissing,
  clearRouteTariff,
  fetchTariffByRoute
} = useTariffs()
const { settings, isLoading: isSettingsLoading, fetchSettings } = useSystemSettings()

const {
  form,
  errors,
  resetForm,
  populateForm,
  addPackage,
  removePackage,
  addProduct,
  removeProduct,
  validate,
  buildPayload
} = useOrderForm()

// ─── Route & Estimated Tariff Resolution ───────────────────────────────────
const isOrderRoute = computed(() => {
  if (!props.order) return false
  const orderFromId = props.order.fromOffice?.id || props.order.fromOfficeId
  const orderToId = props.order.toOffice?.id || props.order.toOfficeId
  return Boolean(orderFromId && orderToId && form.fromOfficeId === orderFromId && form.toOfficeId === orderToId)
})

const effectiveEstimatedPrice = computed<number | null>(() => {
  if (!isOrderRoute.value) return null
  const ep = Number(props.order?.estimatedPrice)
  return !isNaN(ep) && ep > 0 ? ep : null
})

const isLockedTariff = computed(() => {
  return Boolean(isOrderRoute.value && props.order?.tariffRateAtBooking)
})

const effectiveTariff = computed(() => {
  if (isLockedTariff.value && props.order?.tariffRateAtBooking) {
    return {
      pricePerKg: props.order.tariffRateAtBooking,
      isLocked: true
    }
  }
  if (routeTariff.value) {
    return routeTariff.value
  }
  if (effectiveEstimatedPrice.value !== null) {
    return {
      pricePerKg: effectiveEstimatedPrice.value,
      isEstimated: true
    }
  }
  return null
})

const {
  formatPrice,
  volumetricDivisor,
  numericWeight,
  volumetricWeight,
  chargeableWeight,
  billableWeight,
  isVolumetricLarger,
  tariffPricePerKg,
  minimumPrice,
  calculatedOrderPrice
} = useOrderCalculation(form, effectiveTariff, settings)

const getPackageWinnerWeight = (pkg: { weight: string | number; length: string | number; width: string | number; height: string | number }) => {
  return calculatePackageWinnerWeight(pkg, volumetricDivisor.value).winnerWeight
}

// ─── Edit Mode State ───────────────────────────────────────────────────────
const isEditing = computed(() => !!props.order)
const isUnderReview = computed(() => !props.order || props.order.status === 'UNDER_REVIEW' || props.order.status === 'PENDING_ESTIMATE')
const canEditAllDetails = computed(() => !isEditing.value || isUnderReview.value)

// ─── Agreement State ───────────────────────────────────────────────────────
const isAgreed = ref(false)

// ─── Submit Button State ───────────────────────────────────────────────────
const submitButtonText = computed(() => {
  if (props.isSubmitting) {
    if (isRouteTariffMissing.value && !effectiveEstimatedPrice.value) return t('orders.requestingShippingPrice')
    if (isEditing.value) return t('orders.saving')
    return t('orders.submitting')
  }
  if (isRouteTariffMissing.value && !effectiveEstimatedPrice.value) return t('orders.requestShippingPrice')
  if (isEditing.value) return t('orders.saveChanges')
  return t('orders.submit')
})

const isSubmitDisabled = computed(() => {
  if (props.isSubmitting) return true
  if (!isAgreed.value) return true
  if (hasSelectedRoute.value && isRouteTariffLoading.value) return true
  if (hasSelectedRoute.value && routeTariffError.value) return true
  return false
})

const clearErrorWhenValid = (field: string, isValid: boolean) => {
  if (isValid) delete errors[field]
}

const isPositiveNumber = (value: string) => {
  const number = parseFloat(value)
  return value.trim() !== '' && !Number.isNaN(number) && number > 0
}

watch(() => form.recipientType, recipientType => {
  if (recipientType !== 'another') delete errors.receiverId
})
watch(() => form.receiverId, receiverId => clearErrorWhenValid('receiverId', form.recipientType !== 'another' || Boolean(receiverId)))
watch(() => form.fromOfficeId, fromOfficeId => {
  clearErrorWhenValid('fromOfficeId', Boolean(fromOfficeId))
  if (form.toOfficeId === fromOfficeId) delete errors.toOfficeId
})
watch(() => form.toOfficeId, toOfficeId => clearErrorWhenValid(
  'toOfficeId',
  Boolean(toOfficeId) && toOfficeId !== form.fromOfficeId
))
watch(() => form.marketName, marketName => clearErrorWhenValid(
  'marketName',
  !form.isNew || Boolean(marketName.trim())
))
watch(() => form.isNew, isNew => {
  if (!isNew) delete errors.marketName
})
watch(() => form.packages, packages => {
  if (packages.length > 0) delete errors.packages
  packages.forEach((pkg, index) => {
    for (const dimension of ['weight', 'length', 'width', 'height'] as const) {
      clearErrorWhenValid(`package_${index}_${dimension}`, isPositiveNumber(pkg[dimension]))
    }
  })
}, { deep: true })
watch(() => form.products, products => {
  if (products.length > 0) delete errors.products
  products.forEach((product, index) => {
    clearErrorWhenValid(`product_${index}_name`, Boolean(product.name.trim()))
    clearErrorWhenValid(`product_${index}_weight`, isPositiveNumber(product.weight))
    const price = parseFloat(product.price || '')
    clearErrorWhenValid(
      `product_${index}_price`,
      !product.price?.trim() || (!Number.isNaN(price) && price >= 0)
    )
  })
}, { deep: true })

// ─── Derived Options ────────────────────────────────────────────────────────
const officeOptions = computed(() =>
  offices.value.map(o => ({
    value: o.id,
    label: [o.fullAddress, o.country?.[`${currentLanguage.value}Name` as keyof Country]].filter(Boolean).join(', ')
  }))
)

const destinationOfficeOptions = computed(() =>
  offices.value
    .filter(o => o.id !== form.fromOfficeId && o.city !== "Dubai")
    .map(o => ({
      value: o.id,
      label: [o.fullAddress, o.country?.[`${currentLanguage.value}Name` as keyof Country]].filter(Boolean).join(', ')
    }))
)

const receiverOptions = computed(() =>
  receivers.value.map(r => ({
    value: r.id,
    label: `${r.firstName} ${r.lastName}`
  }))
)

const currencyOptions = computed(() => [
  { value: 'USD', label: 'USD – US Dollar' },
  { value: 'EUR', label: 'EUR – Euro' },
  { value: 'AED', label: 'AED – UAE Dirham' },
  { value: 'RUB', label: 'RUB – Russian Ruble' },
  { value: 'AMD', label: 'AMD – Armenian Dram' }
])

const hasSelectedRoute = computed(() =>
  Boolean(form.fromOfficeId && form.toOfficeId && form.fromOfficeId !== form.toOfficeId)
)

const selectedRouteLabel = computed(() => {
  const from = offices.value.find(o => o.id === form.fromOfficeId)
  const to = offices.value.find(o => o.id === form.toOfficeId)
  if (!from || !to) return ''
  const fromCity = from.city || from.province || ''
  const toCity = to.city || to.province || ''
  return fromCity && toCity ? `${fromCity} → ${toCity}` : ''
})

// ─── Tariff Route Fetching ──────────────────────────────────────────────────
let latestTariffRequestId = 0
let activeRouteKey = ''

const loadTariffForCurrentRoute = async (force = false) => {
  const fromId = form.fromOfficeId
  const toId = form.toOfficeId

  if (!fromId || !toId || fromId === toId) {
    activeRouteKey = ''
    clearRouteTariff()
    return
  }

  const routeKey = `${fromId}->${toId}`
  if (!force && routeKey === activeRouteKey && (routeTariff.value || isRouteTariffLoading.value || isRouteTariffMissing.value)) {
    return
  }

  activeRouteKey = routeKey
  clearRouteTariff()

  const currentRequestId = ++latestTariffRequestId
  await fetchTariffByRoute(fromId, toId)

  if (
    currentRequestId !== latestTariffRequestId ||
    form.fromOfficeId !== fromId ||
    form.toOfficeId !== toId
  ) {
    clearRouteTariff()
    activeRouteKey = ''
  }
}

// ─── Background Page Scroll Lock ───────────────────────────────────────────
let originalOverflow = ''
let originalPaddingRight = ''
let isScrollLocked = false

const lockScroll = () => {
  if (!import.meta.client || isScrollLocked) return
  originalOverflow = document.body.style.overflow
  originalPaddingRight = document.body.style.paddingRight

  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
  if (scrollbarWidth > 0) {
    document.body.style.paddingRight = `${scrollbarWidth}px`
  }
  document.body.style.overflow = 'hidden'
  isScrollLocked = true
}

const unlockScroll = () => {
  if (!import.meta.client || !isScrollLocked) return
  document.body.style.overflow = originalOverflow
  document.body.style.paddingRight = originalPaddingRight
  isScrollLocked = false
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.isOpen && !props.isSubmitting) {
    handleClose()
  }
}

// ─── Exchange Rate ──────────────────────────────────────────────────────────
const exchangeRate = ref<number | null>(null)
const isExchangeRateLoading = ref(false)

const fetchExchangeRate = async () => {
  isExchangeRateLoading.value = true
  try {
    const rate = await ordersService.getRubExchangeRate()
    if (rate !== null) {
      exchangeRate.value = rate
    }
  } catch (err) {
    console.error('Failed to fetch RUB exchange rate:', err)
  } finally {
    isExchangeRateLoading.value = false
  }
}

/**
 * Initialises the exchange rate for the modal:
 * - Editing an existing order → reuse the rate saved on the order (order.rate),
 *   so the displayed RUB price stays consistent with what was shown at creation time.
 * - Creating a new order → fetch the live rate from cb.am.
 */
const initExchangeRate = () => {
  const savedRate = props.order?.rate != null ? Number(props.order.rate) : NaN
  if (!isNaN(savedRate) && savedRate > 0) {
    // Reuse the rate that was stored at order-creation time — no network call needed.
    exchangeRate.value = savedRate
  } else {
    // New order: fetch live rate.
    fetchExchangeRate()
  }
}

// ─── Watchers & Lifecycle ──────────────────────────────────────────────────
watch(
  () => props.isOpen,
  async (isOpen) => {
    isAgreed.value = false
    if (isOpen) {
      lockScroll()
      populateForm(props.order)
      loadTariffForCurrentRoute()
      initExchangeRate()
      await Promise.all([
        fetchOffices(),
        fetchReceivers(),
        fetchSettings()
      ])
    } else {
      unlockScroll()
      activeRouteKey = ''
      clearRouteTariff()
      resetForm()
    }
  },
  { immediate: false }
)

watch(
  () => props.order,
  (newOrder) => {
    if (props.isOpen) {
      populateForm(newOrder)
      loadTariffForCurrentRoute()
    }
  }
)

watch(
  [() => form.fromOfficeId, () => form.toOfficeId],
  () => {
    loadTariffForCurrentRoute()
  }
)

watch(
  () => form.fromOfficeId,
  () => {
    if (form.toOfficeId === form.fromOfficeId) {
      form.toOfficeId = ''
    }
  }
)

onMounted(() => {
  if (props.isOpen) {
    lockScroll()
    initExchangeRate()
  }
  if (import.meta.client) {
    window.addEventListener('keydown', onKeydown)
  }
})

onUnmounted(() => {
  unlockScroll()
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
  }
})

// ─── Submit & Close ──────────────────────────────────────────────────────────
const handleSubmit = () => {
  if (props.isSubmitting) return
  if (!isAgreed.value) return
  if (!validate(canEditAllDetails.value)) return
  if (hasSelectedRoute.value && isRouteTariffLoading.value) return

  // If a tariff exists for the route (standard or estimated), price calculation is required
  if (effectiveTariff.value && (calculatedOrderPrice.value === null || calculatedOrderPrice.value === undefined)) {
    return
  }

  // When route tariff is missing and no estimated price exists, shipping price is optional and passed as null so inquiry is created with PENDING_ESTIMATE status
  const shippingPrice = (isRouteTariffMissing.value && !effectiveEstimatedPrice.value)
    ? null
    : calculatedOrderPrice.value

  const payload = buildPayload(
    isEditing.value,
    canEditAllDetails.value,
    shippingPrice,
    isEditing.value ? undefined : exchangeRate.value
  )
  if (!isEditing.value && exchangeRate.value !== null && exchangeRate.value !== undefined) {
    payload.rate = exchangeRate.value
  } else if (isEditing.value) {
    delete (payload as any).rate
  }
  emit('submit', payload)
}

const handleClose = () => {
  if (!props.isSubmitting) {
    isAgreed.value = false
    emit('close')
  }
}
</script>

<style scoped>
:deep(.space-y-1\.5:has(> label)) {
  position: relative;
  padding-bottom: 3.5rem;
}

:deep(.space-y-1\.5:has(> label) > p) {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  margin-top: 0;
  min-height: 3.25rem;
  box-sizing: border-box;
  align-items: flex-start;
  padding-top: 0.25rem;
}

@media (max-width: 639px) {
  :deep(.space-y-1\.5:has(> label)) {
    padding-bottom: 2.25rem;
  }

  :deep(.space-y-1\.5:has(> label) > p) {
    min-height: 2rem;
  }
}

.fade-modal-enter-active,
.fade-modal-leave-active {
  transition: opacity 0.25s ease;
}

.fade-modal-enter-from,
.fade-modal-leave-to {
  opacity: 0;
}

@keyframes scaleUp {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.animate-scale-up {
  animation: scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
