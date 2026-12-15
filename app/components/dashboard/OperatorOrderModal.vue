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
              {{ t('orders.addOrder') }}
              <span class="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                Operator
              </span>
            </h3>
            <p class="text-[11px] sm:text-xs text-slate-500 font-medium leading-normal mt-0.5">
              {{ t('orders.addOrderSubtitle') }}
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
          <div class="px-4 sm:px-6 py-3.5 sm:py-4 space-y-4 flex-1 overflow-y-auto overscroll-contain">
            <!-- Error Banner -->
            <AlertBanner v-if="error" :message="error" />

            <!-- ── Customer Information (Unregistered User) ───────────── -->
            <div class="space-y-3 p-3.5 bg-slate-50/90 rounded-2xl border border-slate-200/80">
              <label class="block text-xs font-bold uppercase tracking-wider text-primary/90">
                {{ t('manageOrders.customerInfo') || 'Customer Information' }}
              </label>

              <!-- Entity Type Switch: Individual vs Legal Entity -->
              <EntityTypeSwitch
                v-model="guestIsIndividual"
                :label="t('verify.entityType')"
                :individual-label="t('verify.individual')"
                :legal-entity-label="t('verify.legalEntity')"
              />

                <!-- Individual Fields -->
                <template v-if="guestIsIndividual">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                    <BaseInput
                      id="guestFirstName"
                      v-model="guestFirstName"
                      :label="t('verify.firstName')"
                      :placeholder="t('verify.firstNamePlaceholder')"
                      :required="true"
                      :error="errors.guestFirstName"
                      :disabled="isSubmitting"
                    >
                      <template #icon>
                        <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </template>
                    </BaseInput>

                    <BaseInput
                      id="guestLastName"
                      v-model="guestLastName"
                      :label="t('verify.lastName')"
                      :placeholder="t('verify.lastNamePlaceholder')"
                      :error="errors.guestLastName"
                      :disabled="isSubmitting"
                      required
                    >
                      <template #icon>
                        <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </template>
                    </BaseInput>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                    <BaseSelect
                      id="guestDocumentType"
                      v-model="selectedDocumentType"
                      :label="t('verify.documentType')"
                      required
                      :placeholder="t('verify.documentTypePlaceholder')"
                      :options="documentTypeOptions"
                      :disabled="isSubmitting"
                    />

                    <BaseInput
                      id="guestDocumentNumber"
                      v-model="guestDocumentNumber"
                      :label="t('verify.documentNumber')"
                      required
                      :placeholder="t('verify.documentNumberPlaceholder')"
                      :error="errors.guestDocumentNumber"
                      :disabled="isSubmitting"
                    >
                      <template #icon>
                        <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2" />
                        </svg>
                      </template>
                    </BaseInput>
                  </div>
                </template>

                <!-- Legal Entity Fields -->
                <template v-else>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                    <BaseInput
                      id="guestCompanyName"
                      v-model="guestCompanyName"
                      :label="t('verify.companyName')"
                      :placeholder="t('verify.companyNamePlaceholder')"
                      :error="errors.guestCompanyName"
                      :disabled="isSubmitting"
                      required
                    >
                      <template #icon>
                        <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0v-4m0 4h4" />
                        </svg>
                      </template>
                    </BaseInput>

                    <BaseInput
                      id="guestTaxpayerId"
                      v-model="guestTaxpayerId"
                      :label="t('verify.taxpayerId')"
                      :placeholder="t('verify.taxpayerIdPlaceholder')"
                      :error="errors.guestTaxpayerId"
                      :disabled="isSubmitting"
                      required
                    >
                      <template #icon>
                        <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </template>
                    </BaseInput>
                  </div>

                  <!-- <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                    <BaseInput
                      id="guestContactFirstName"
                      v-model="guestFirstName"
                      :label="t('verify.firstName') + ' (' + (t('orders.recipient') || 'Contact Person') + ')'"
                      :placeholder="t('verify.firstNamePlaceholder')"
                      :required="true"
                      :error="errors.guestFirstName"
                      :disabled="isSubmitting"
                    />

                    <BaseInput
                      id="guestContactLastName"
                      v-model="guestLastName"
                      :label="t('verify.lastName')"
                      required
                      :placeholder="t('verify.lastNamePlaceholder')"
                      :error="errors.guestLastName"
                      :disabled="isSubmitting"
                    />
                  </div> -->
                </template>

                <!-- Phone & Optional Email -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  <PhoneInput
                    v-model="guestPhoneNumber"
                    :label="t('verify.phoneNumber')"
                    :required="true"
                    :error="errors.guestPhoneNumber"
                  />

                  <BaseInput
                    id="guestEmail"
                    v-model="guestEmail"
                    type="email"
                    :label="t('auth.emailLabel')"
                    :placeholder="t('auth.emailPlaceholder')"
                    :error="errors.guestEmail"
                    :disabled="isSubmitting"
                  >
                    <template #icon>
                      <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                      </svg>
                    </template>
                  </BaseInput>
                </div>

                <!-- ── Guest Receiver (Optional) ────────────────────────────── -->
                <div class="p-2.5 sm:p-3 bg-white rounded-xl border border-slate-200/90 space-y-1.5 sm:space-y-2.5 mt-1.5 sm:mt-2">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold text-slate-800">
                      {{ t('addresses.receiver') }}
                    </span>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2.5">
                    <BaseInput
                      id="guestReceiverFirstName"
                      v-model="guestReceiverFirstName"
                      :label="t('verify.firstName')"
                      :placeholder="t('verify.firstNamePlaceholder')"
                      :error="errors.guestReceiverFirstName"
                      :disabled="isSubmitting"
                      required
                    />

                    <BaseInput
                      id="guestReceiverLastName"
                      v-model="guestReceiverLastName"
                      :label="t('verify.lastName')"
                      :placeholder="t('verify.lastNamePlaceholder')"
                      :error="errors.guestReceiverLastName"
                      :disabled="isSubmitting"
                      required
                    />

                    <PhoneInput
                      v-model="guestReceiverPhoneNumber"
                      :label="t('verify.phoneNumber')"
                      :error="errors.guestReceiverPhoneNumber"
                      required
                    />
                  </div>
                </div>
              </div>

            <!-- ── Offices Section ────────────────────────────────────────── -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <BaseSelect
                id="operatorFromOfficeId"
                v-model="fromOfficeId"
                :label="t('orders.fromOffice')"
                :placeholder="t('orders.fromOfficePlaceholder')"
                :options="officeOptions"
                :required="true"
                :error="errors.fromOfficeId"
                :disabled="isSubmitting || officesLoading"
              />

              <BaseSelect
                id="operatorToOfficeId"
                v-model="toOfficeId"
                :label="t('orders.toOffice')"
                :placeholder="t('orders.toOfficePlaceholder')"
                :options="destinationOfficeOptions"
                :required="true"
                :error="errors.toOfficeId"
                :disabled="isSubmitting || officesLoading"
              />
            </div>

            <!-- ── Route Tariff Display ───────────────────────────────────── -->
            <OrderRouteTariffDisplay
              v-if="hasSelectedRoute && !isRouteTariffMissing"
              :tariff="routeTariff"
              :estimated-price="null"
              :loading="isRouteTariffLoading"
              :is-missing="isRouteTariffMissing"
              :error="routeTariffError"
              :route-label="selectedRouteLabel"
              :format-price="formatPrice"
              :is-locked="false"
              :tariff-rate-at-booking="null"
              @retry="loadTariffForCurrentRoute(true)"
            />

            <BaseInput
              v-if="hasSelectedRoute && !isRouteTariffLoading && isRouteTariffMissing"
              id="estimatedPrice"
              v-model="estimatedPrice"
              type="number"
              min="0.01"
              step="any"
              required
              :label="t('orders.routeTariff')"
              :placeholder="t('orders.estimatedPricePlaceholder')"
              :error="errors.estimatedPrice"
              :disabled="isSubmitting"
            >
              <template #icon>
                <span class="text-xs font-bold text-slate-500">AMD</span>
              </template>
            </BaseInput>

            <!-- ── Flight Schedule Selection ─────────────────────────────── -->
            <FlightScheduleSelector
              v-model="flightScheduleId"
              :from-office-id="fromOfficeId"
              :to-office-id="toOfficeId"
              :disabled="isSubmitting"
            />

            <!-- ── Dynamic Package List Section ─────────────────────────────── -->
            <div class="space-y-3">
              <!-- Header: Title, Total Package Count, and + Add Package Button -->
              <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="text-xs font-bold uppercase tracking-wider text-primary/90">
                    {{ t('orders.dimensions') }}
                    <span class="text-slate-400 normal-case font-normal ml-1">(cm / kg)</span>
                  </p>
                  <span
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20"
                    :title="t('orders.totalPackages')"
                  >
                    <svg class="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <span>{{ packages.length }} {{ packages.length === 1 ? (t('orders.package') || 'package') : (t('orders.pieces') || 'packages') }}</span>
                  </span>
                </div>

                <!-- Add Package Button -->
                <button
                  type="button"
                  @click="addPackage"
                  :disabled="isSubmitting"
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
                  v-for="(pkg, index) in packages"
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
                      :disabled="packages.length <= 1 || isSubmitting"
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
                      :id="`operator-pkg-${index}-weight`"
                      v-model="pkg.weight"
                      type="number"
                      min="0"
                      step="any"
                      :label="t('orders.weight')"
                      :placeholder="t('orders.weightPlaceholder')"
                      :required="true"
                      :error="errors[`package_${index}_weight`]"
                      :disabled="isSubmitting"
                    />
                    <BaseInput
                      :id="`operator-pkg-${index}-length`"
                      v-model="pkg.length"
                      type="number"
                      min="0"
                      step="any"
                      :label="t('orders.length')"
                      :placeholder="t('orders.lengthPlaceholder')"
                      :required="true"
                      :error="errors[`package_${index}_length`]"
                      :disabled="isSubmitting"
                    />
                    <BaseInput
                      :id="`operator-pkg-${index}-width`"
                      v-model="pkg.width"
                      type="number"
                      min="0"
                      step="any"
                      :label="t('orders.width')"
                      :placeholder="t('orders.widthPlaceholder')"
                      :required="true"
                      :error="errors[`package_${index}_width`]"
                      :disabled="isSubmitting"
                    />
                    <BaseInput
                      :id="`operator-pkg-${index}-height`"
                      v-model="pkg.height"
                      type="number"
                      min="0"
                      step="any"
                      :label="t('orders.height')"
                      :placeholder="t('orders.heightPlaceholder')"
                      :required="true"
                      :error="errors[`package_${index}_height`]"
                      :disabled="isSubmitting"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- ── Order Price Calculation Card ──────────────────────────── -->
            <OrderPriceCalculationCard
              :loading="isRouteTariffLoading || isSettingsLoading"
              :has-route="Boolean(fromOfficeId && toOfficeId)"
              :is-route-tariff-missing="isRouteTariffMissing && !validManualEstimate"
              :operator-order="true"
              :numeric-weight="numericWeight"
              :volumetric-weight="volumetricWeight"
              :chargeable-weight="chargeableWeight"
              :billable-weight="billableWeight"
              :is-volumetric-larger="isVolumetricLarger"
              :tariff-price-per-kg="tariffPricePerKg"
              :minimum-price="minimumPrice"
              :calculated-order-price="calculatedOrderPrice"
              :format-price="formatPrice"
              :is-locked="false"
              :tariff-rate-at-booking="null"
              :exchange-rate="exchangeRate"
            />

            <!-- ── Dynamic Products List Section ─────────────────────────── -->
            <div class="space-y-3">
              <!-- Header: Title, Total Products Count, and + Add Product Button -->
              <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="text-xs font-bold uppercase tracking-wider text-primary/90">
                    {{ t('orders.products') || 'Products' }}
                  </p>
                  <span
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20"
                    :title="t('orders.totalProducts')"
                  >
                    <svg class="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span>{{ products.length }} {{ products.length === 1 ? (t('orders.product') || 'product') : (t('orders.products') || 'products') }}</span>
                  </span>
                </div>

                <!-- Add Product Button -->
                <button
                  type="button"
                  @click="addProduct"
                  :disabled="isSubmitting"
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
                  <label for="operatorOrderCurrency" class="block text-xs font-bold text-slate-800">
                    {{ t('orders.currency') }}
                    <span class="text-slate-400 font-normal text-[11px] ml-1">({{ t('orders.invoiceOptional') || 'optional' }})</span>
                  </label>
                  <p class="text-[11px] text-slate-500 mt-0.5">
                    {{ t('orders.currencyAppliesToAll') || 'Applies to all product prices in this order' }}
                  </p>
                </div>
                <div class="w-full sm:w-48 shrink-0">
                  <BaseSelect
                    id="operatorOrderCurrency"
                    v-model="currency"
                    :placeholder="t('orders.currencyPlaceholder')"
                    :options="currencyOptions"
                    :required="false"
                    :error="errors.currency"
                    :disabled="isSubmitting"
                  />
                </div>
              </div>

              <!-- Product Rows List -->
              <div class="space-y-2.5">
                <div
                  v-for="(product, index) in products"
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
                      :disabled="products.length <= 1 || isSubmitting"
                      class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      :title="t('orders.removeProduct')"
                      :aria-label="t('orders.removeProduct')"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  <!-- Inputs: Name (required), Weight (required), Price (optional), TN VED (optional) -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end sm:gap-2.5">
                    <div class="sm:col-span-4">
                      <BaseInput
                        :id="`operator-product-${index}-name`"
                        v-model="product.name"
                        type="text"
                        :label="t('orders.productItemName')"
                        :placeholder="t('orders.productItemNamePlaceholder')"
                        :required="true"
                        :error="errors[`product_${index}_name`]"
                        :disabled="isSubmitting"
                      />
                    </div>
                    <div class="sm:col-span-3">
                      <BaseInput
                        :id="`operator-product-${index}-weight`"
                        v-model="product.weight"
                        type="number"
                        min="0"
                        step="any"
                        :label="t('orders.productItemWeight')"
                        :placeholder="t('orders.weightPlaceholder')"
                        :required="true"
                        :error="errors[`product_${index}_weight`]"
                        :disabled="isSubmitting"
                      />
                    </div>
                    <div class="sm:col-span-2">
                      <BaseInput
                        :id="`operator-product-${index}-price`"
                        v-model="product.price"
                        type="number"
                        min="0"
                        step="any"
                        :label="t('orders.productItemPrice')"
                        :placeholder="t('orders.productPricePlaceholder')"
                        :error="errors[`product_${index}_price`]"
                        :disabled="isSubmitting"
                      />
                    </div>
                    <div class="sm:col-span-3">
                      <BaseInput
                        :id="`operator-product-${index}-tnved`"
                        v-model="product.tnVedCode"
                        type="text"
                        :label="t('manageOrders.tnVedCode') || 'TN VED Code'"
                        placeholder="e.g. 8471300000"
                        :disabled="isSubmitting"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Product Condition -->
            <div>
              <ProductConditionSwitch
                v-model="isNew"
                :disabled="isSubmitting"
                :required="true"
              />
            </div>

            <!-- Market / Store Name (Required when isNew is true, optional when false) -->
            <BaseInput
              id="operatorOrderMarketName"
              v-model="marketName"
              :label="t('orders.marketName')"
              :placeholder="t('orders.marketNamePlaceholder')"
              :required="isNew"
              :error="errors.marketName"
              :disabled="isSubmitting"
            >
              <template #icon>
                <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </template>
            </BaseInput>

            <!-- Invoice File Upload -->
            <OrderInvoiceUpload
              v-model="invoice"
              :can-edit="true"
              :disabled="isSubmitting"
            />

            <!-- Comment -->
            <BaseTextarea
              id="operatorOrderComment"
              v-model="comment"
              :label="t('orders.comment')"
              :placeholder="t('orders.commentPlaceholder')"
              :disabled="isSubmitting"
              :rows="2"
            />
          </div>

          <!-- ── Modal Footer (Fixed at Bottom) ──────────────────────────── -->
          <div class="px-4 sm:px-6 py-2.5 sm:py-3 border-t border-slate-100 bg-slate-50/80 shrink-0 flex items-center justify-end gap-2.5">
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
              class="!min-h-[36px] !py-1.5 !px-5 text-xs font-bold"
              :loading="isSubmitting"
              :disabled="isSubmitting"
            >
              <span>{{ isSubmitting ? (t('orders.submitting') || 'Submitting...') : (t('orders.submit') || 'Create Order') }}</span>
            </BaseButton>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseTextarea from '~/components/ui/BaseTextarea.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import EntityTypeSwitch from '~/components/ui/EntityTypeSwitch.vue'
import PhoneInput from '~/components/ui/PhoneInput.vue'
import ProductConditionSwitch from '~/components/ui/ProductConditionSwitch.vue'
import OrderRouteTariffDisplay from '~/components/dashboard/order/OrderRouteTariffDisplay.vue'
import OrderPriceCalculationCard from '~/components/dashboard/order/OrderPriceCalculationCard.vue'
import OrderInvoiceUpload from '~/components/dashboard/order/OrderInvoiceUpload.vue'
import FlightScheduleSelector from '~/components/dashboard/order/FlightScheduleSelector.vue'

import { useI18n } from '~/composables/useI18n'
import { useOffices } from '~/composables/useOffices'
import { useTariffs } from '~/composables/useTariffs'
import { useSystemSettings } from '~/composables/useSystemSettings'
import { useOrderCalculation } from '~/composables/useOrderCalculation'
import { calculatePackageWinnerWeight } from '~/utils/packageCalculator'
import { ordersService } from '~/services/orders.service'
import { parsePhoneNumberFromString } from 'libphonenumber-js'
import type { Order, OrderCurrency } from '~/types/order'
import type { Country } from '~/types/office'

// ─── Props & Emits ─────────────────────────────────────────────────────────
const props = defineProps<{
  isOpen: boolean
  defaultFromOfficeId?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'success', order: Order): void
}>()

// ─── Composables ───────────────────────────────────────────────────────────
const { t, currentLanguage } = useI18n()
const { offices, isLoading: officesLoading, fetchOffices } = useOffices()
const {
  routeTariff,
  isRouteTariffLoading,
  routeTariffError,
  isRouteTariffMissing,
  clearRouteTariff,
  fetchTariffByRoute
} = useTariffs()
const { settings, isLoading: isSettingsLoading, fetchSettings } = useSystemSettings()

// ─── Guest Customer Fields ──────────────────────────────────────────────────
const guestIsIndividual = ref(true)
const guestFirstName = ref('')
const guestLastName = ref('')
const guestPhoneNumber = ref('')
const guestEmail = ref('')
const selectedDocumentType = ref('Passport')
const guestDocumentNumber = ref('')
const guestCompanyName = ref('')
const guestTaxpayerId = ref('')

watch(guestIsIndividual, () => {
  delete errors.guestFirstName
  delete errors.guestLastName
  delete errors.guestDocumentNumber
  delete errors.guestCompanyName
  delete errors.guestTaxpayerId
})

// Guest Receiver Fields
const guestReceiverFirstName = ref('')
const guestReceiverLastName = ref('')
const guestReceiverPhoneNumber = ref('')

// ─── Shared Order Fields ───────────────────────────────────────────────────
const fromOfficeId = ref('')
const toOfficeId = ref('')
const currency = ref<OrderCurrency>('RUB')
const estimatedPrice = ref('')
const isNew = ref(true)
const marketName = ref('')
const comment = ref('')
const invoice = ref<File | null>(null)
const flightScheduleId = ref('')

export interface PackageInputItem {
  weight: string
  length: string
  width: string
  height: string
}

export interface ProductInputItem {
  name: string
  weight: string
  price: string
  tnVedCode?: string
}

const packages = ref<PackageInputItem[]>([
  { weight: '', length: '', width: '', height: '' }
])

const products = ref<ProductInputItem[]>([
  { name: '', weight: '', price: '', tnVedCode: '' }
])

// ─── UI / Error State ──────────────────────────────────────────────────────
const isSubmitting = ref(false)
const error = ref<string | null>(null)
const errors = reactive<Record<string, string>>({})

const clearErrors = () => {
  error.value = null
  Object.keys(errors).forEach(key => delete errors[key])
}

// ─── Package & Product Rows Management ─────────────────────────────────────
const addPackage = () => {
  packages.value.push({ weight: '', length: '', width: '', height: '' })
}

const removePackage = (index: number) => {
  if (packages.value.length > 1) {
    packages.value.splice(index, 1)
  }
}

const addProduct = () => {
  products.value.push({ name: '', weight: '', price: '', tnVedCode: '' })
}

const removeProduct = (index: number) => {
  if (products.value.length > 1) {
    products.value.splice(index, 1)
  }
}

// ─── Calculation Adapter ───────────────────────────────────────────────────
const formForCalculation = reactive({
  packages: packages.value,
  fromOfficeId,
  toOfficeId
})

watch(
  packages,
  (newPackages) => {
    formForCalculation.packages = newPackages
  },
  { deep: true }
)

const effectiveTariff = computed(() => {
  if (routeTariff.value) {
    return routeTariff.value
  }
  if (isRouteTariffMissing.value && validManualEstimate.value) {
    return { pricePerKg: Number(estimatedPrice.value) }
  }
  return null
})

const validManualEstimate = computed(() => {
  if (estimatedPrice.value.trim() === '') return false
  const amount = Number(estimatedPrice.value)
  return Number.isFinite(amount) && amount >= 0.01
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
} = useOrderCalculation(formForCalculation as any, effectiveTariff, settings)

const getPackageWinnerWeight = (pkg: PackageInputItem) => {
  return calculatePackageWinnerWeight(pkg, volumetricDivisor.value).winnerWeight
}

// ─── Select Options ────────────────────────────────────────────────────────
const officeOptions = computed(() =>
  offices.value.map(o => ({
    value: o.id,
    label: [o.fullAddress, o.country?.[`${currentLanguage.value}Name` as keyof Country]].filter(Boolean).join(', ')
  }))
)

const destinationOfficeOptions = computed(() =>
  offices.value
    .filter(o => o.id !== fromOfficeId.value && o.city !== 'Dubai')
    .map(o => ({
      value: o.id,
      label: [o.fullAddress, o.country?.[`${currentLanguage.value}Name` as keyof Country]].filter(Boolean).join(', ')
    }))
)

const documentTypeOptions = computed(() => [
  { value: 'Passport', label: t('verify.docPassport') },
  { value: 'IdCard', label: t('verify.docIdCard') },
  { value: 'Biometric', label: t('verify.docBiometric') },
  { value: 'Foreign', label: t('verify.docForeign') }
])

const currencyOptions = computed(() => [
  { value: 'USD', label: 'USD – US Dollar' },
  { value: 'EUR', label: 'EUR – Euro' },
  { value: 'AED', label: 'AED – UAE Dirham' },
  { value: 'RUB', label: 'RUB – Russian Ruble' },
  { value: 'AMD', label: 'AMD – Armenian Dram' }
])

const hasSelectedRoute = computed(() =>
  Boolean(fromOfficeId.value && toOfficeId.value && fromOfficeId.value !== toOfficeId.value)
)

const selectedRouteLabel = computed(() => {
  const from = offices.value.find(o => o.id === fromOfficeId.value)
  const to = offices.value.find(o => o.id === toOfficeId.value)
  if (!from || !to) return ''
  const fromCity = from.city || from.province || ''
  const toCity = to.city || to.province || ''
  return fromCity && toCity ? `${fromCity} → ${toCity}` : ''
})

// ─── Document Label Resolution (HY, EN, RU) ────────────────────────────────
const docTypeLabels: Record<string, { hy: string; en: string; ru: string }> = {
  Passport: { hy: 'ՀՀ Անձնագիր', en: 'RA Passport', ru: 'Паспорт РА' },
  IdCard: { hy: 'Նույնականացման քարտ', en: 'ID Card', ru: 'Идентификационная карта' },
  Biometric: { hy: 'Կենսաչափական անձնագիր', en: 'Biometric Passport', ru: 'Биометрический паспорт' },
  Foreign: { hy: 'Օտարերկրյա անձնագիր', en: 'Foreign Passport', ru: 'Иностранный паспорт' }
}

// ─── Tariff Route Fetching ──────────────────────────────────────────────────
let latestTariffRequestId = 0
let activeRouteKey = ''

const loadTariffForCurrentRoute = async (force = false) => {
  const fromId = fromOfficeId.value
  const toId = toOfficeId.value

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
    fromOfficeId.value !== fromId ||
    toOfficeId.value !== toId
  ) {
    clearRouteTariff()
    activeRouteKey = ''
  }
}

// ─── Reset Form ─────────────────────────────────────────────────────────────
const resetForm = () => {
  clearErrors()
  guestIsIndividual.value = true
  guestFirstName.value = ''
  guestLastName.value = ''
  guestPhoneNumber.value = ''
  guestEmail.value = ''
  selectedDocumentType.value = 'Passport'
  guestDocumentNumber.value = ''
  guestCompanyName.value = ''
  guestTaxpayerId.value = ''
  guestReceiverFirstName.value = ''
  guestReceiverLastName.value = ''
  guestReceiverPhoneNumber.value = ''
  fromOfficeId.value = props.defaultFromOfficeId || ''
  toOfficeId.value = ''
  currency.value = 'RUB'
  estimatedPrice.value = ''
  isNew.value = true
  marketName.value = ''
  comment.value = ''
  invoice.value = null
  flightScheduleId.value = ''
  packages.value = [{ weight: '', length: '', width: '', height: '' }]
  products.value = [{ name: '', weight: '', price: '', tnVedCode: '' }]
}

// ─── Validation ─────────────────────────────────────────────────────────────
const validate = (): boolean => {
  clearErrors()
  let isValid = true

  // Customer validation (unregistered / guest user)
  if (guestIsIndividual.value) {
    if (!guestFirstName.value || !guestFirstName.value.trim()) {
      errors.guestFirstName = t('verify.errFirstNameRequired') || 'First name is required'
      isValid = false
    }

    if (!guestLastName.value || !guestLastName.value.trim()) {
      errors.guestLastName = t('verify.errLastNameRequired') || 'Last name is required'
      isValid = false
    }

    if (!guestDocumentNumber.value || !guestDocumentNumber.value.trim()) {
      errors.guestDocumentNumber = t('verify.errDocumentNumberRequired') || 'Document number is required'
      isValid = false
    }
  } else {
    if (!guestCompanyName.value || !guestCompanyName.value.trim()) {
      errors.guestCompanyName = t('verify.errCompanyNameRequired') || 'Company name is required'
      isValid = false
    }

    if (!guestTaxpayerId.value || !guestTaxpayerId.value.trim()) {
      errors.guestTaxpayerId = t('verify.errTaxpayerIdRequired') || 'Taxpayer ID is required'
      isValid = false
    }
  }

  if (!guestPhoneNumber.value || !guestPhoneNumber.value.trim()) {
    errors.guestPhoneNumber = t('verify.errPhoneRequired') || 'Phone number is required'
    isValid = false
  } else {
    const parsed = parsePhoneNumberFromString(guestPhoneNumber.value.trim(), 'AM')
    if (parsed && parsed.isValid()) {
      guestPhoneNumber.value = parsed.number
    }
  }

  if (guestEmail.value && guestEmail.value.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(guestEmail.value.trim())) {
      errors.guestEmail = 'Invalid email address'
      isValid = false
    }
  }

  if (!guestReceiverFirstName.value.trim()) {
    errors.guestReceiverFirstName = t('verify.errFirstNameRequired') || 'First name is required'
    isValid = false
  }

  if (!guestReceiverLastName.value.trim()) {
    errors.guestReceiverLastName = t('verify.errLastNameRequired') || 'Last name is required'
    isValid = false
  }

  if (!guestReceiverPhoneNumber.value.trim()) {
    errors.guestReceiverPhoneNumber = t('verify.errPhoneRequired') || 'Phone number is required'
    isValid = false
  } else {
    const parsed = parsePhoneNumberFromString(guestReceiverPhoneNumber.value.trim(), 'AM')
    if (parsed && parsed.isValid()) {
      guestReceiverPhoneNumber.value = parsed.number
    }
  }

  // Offices validation
  if (!fromOfficeId.value) {
    errors.fromOfficeId = t('orders.errFromOfficeRequired') || 'From office is required'
    isValid = false
  }

  if (!toOfficeId.value) {
    errors.toOfficeId = t('orders.errToOfficeRequired') || 'To office is required'
    isValid = false
  }

  if (fromOfficeId.value && toOfficeId.value && fromOfficeId.value === toOfficeId.value) {
    errors.toOfficeId = t('orders.errSameOffices') || 'From and to offices cannot be the same'
    isValid = false
  }

  if (hasSelectedRoute.value && !isRouteTariffLoading.value && isRouteTariffMissing.value && estimatedPrice.value.trim() !== '') {
    const estimate = Number(estimatedPrice.value)
    if (!Number.isFinite(estimate)) {
      errors.estimatedPrice = t('orders.errEstimatedPriceNumeric')
      isValid = false
    } else if (estimate < 0.01) {
      errors.estimatedPrice = t('orders.errEstimatedPriceMinimum')
      isValid = false
    }
  } else if (hasSelectedRoute.value && !isRouteTariffLoading.value && isRouteTariffMissing.value) {
    errors.estimatedPrice = t('orders.errEstimatedPriceRequired')
    isValid = false
  }

  // Market name validation (required when isNew is true)
  if (isNew.value && (!marketName.value || !marketName.value.trim())) {
    errors.marketName = t('orders.errMarketNameRequired') || 'Market name is required for new items'
    isValid = false
  }

  // Packages validation
  if (!packages.value || packages.value.length === 0) {
    errors.packages = 'At least 1 package is required'
    isValid = false
  } else {
    packages.value.forEach((pkg, index) => {
      const w = parseFloat(pkg.weight)
      if (!pkg.weight || isNaN(w) || w <= 0) {
        errors[`package_${index}_weight`] = t('orders.errWeightRequired') || 'Valid weight required'
        isValid = false
      }
      const l = parseFloat(pkg.length)
      if (!pkg.length || isNaN(l) || l <= 0) {
        errors[`package_${index}_length`] = t('orders.errLengthRequired') || 'Valid length required'
        isValid = false
      }
      const wi = parseFloat(pkg.width)
      if (!pkg.width || isNaN(wi) || wi <= 0) {
        errors[`package_${index}_width`] = t('orders.errWidthRequired') || 'Valid width required'
        isValid = false
      }
      const h = parseFloat(pkg.height)
      if (!pkg.height || isNaN(h) || h <= 0) {
        errors[`package_${index}_height`] = t('orders.errHeightRequired') || 'Valid height required'
        isValid = false
      }
    })
  }

  // Products validation
  if (!products.value || products.value.length === 0) {
    errors.products = 'At least 1 product is required'
    isValid = false
  } else {
    products.value.forEach((prod, index) => {
      if (!prod.name || !prod.name.trim()) {
        errors[`product_${index}_name`] = t('orders.errProductNameRequired') || 'Product name is required'
        isValid = false
      }
      const pw = parseFloat(prod.weight)
      if (!prod.weight || isNaN(pw) || pw <= 0) {
        errors[`product_${index}_weight`] = t('orders.errProductWeightRequired') || 'Valid product weight required'
        isValid = false
      }
      if (prod.price && prod.price.trim() !== '') {
        const pr = parseFloat(prod.price)
        if (isNaN(pr) || pr < 0) {
          errors[`product_${index}_price`] = 'Price must be non-negative'
          isValid = false
        }
      }
    })
  }

  return isValid
}

const clearErrorWhenValid = (field: string, isValid: boolean) => {
  if (isValid) delete errors[field]
}

const isPositiveNumber = (value: string) => {
  const number = Number(value)
  return value.trim() !== '' && Number.isFinite(number) && number > 0
}

watch(guestFirstName, value => clearErrorWhenValid('guestFirstName', Boolean(value.trim())))
watch(guestLastName, value => clearErrorWhenValid('guestLastName', Boolean(value.trim())))
watch(guestDocumentNumber, value => clearErrorWhenValid('guestDocumentNumber', Boolean(value.trim())))
watch(guestCompanyName, value => clearErrorWhenValid('guestCompanyName', Boolean(value.trim())))
watch(guestTaxpayerId, value => clearErrorWhenValid('guestTaxpayerId', Boolean(value.trim())))
watch(guestPhoneNumber, value => clearErrorWhenValid('guestPhoneNumber', Boolean(value.trim())))
watch(guestReceiverFirstName, value => clearErrorWhenValid('guestReceiverFirstName', Boolean(value.trim())))
watch(guestReceiverLastName, value => clearErrorWhenValid('guestReceiverLastName', Boolean(value.trim())))
watch(guestReceiverPhoneNumber, value => clearErrorWhenValid('guestReceiverPhoneNumber', Boolean(value.trim())))
watch(guestEmail, value => clearErrorWhenValid('guestEmail', !value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())))
watch(fromOfficeId, value => clearErrorWhenValid('fromOfficeId', Boolean(value)))
watch(toOfficeId, value => clearErrorWhenValid('toOfficeId', Boolean(value) && value !== fromOfficeId.value))
watch(estimatedPrice, value => {
  if (value.trim() === '') return
  const amount = Number(value)
  clearErrorWhenValid('estimatedPrice', Number.isFinite(amount) && amount >= 0.01)
})
watch(marketName, value => clearErrorWhenValid('marketName', !isNew.value || Boolean(value.trim())))
watch(packages, rows => {
  if (rows.length) delete errors.packages
  rows.forEach((pkg, index) => {
    for (const dimension of ['weight', 'length', 'width', 'height'] as const) {
      clearErrorWhenValid(`package_${index}_${dimension}`, isPositiveNumber(pkg[dimension]))
    }
  })
}, { deep: true })
watch(products, rows => {
  if (rows.length) delete errors.products
  rows.forEach((product, index) => {
    clearErrorWhenValid(`product_${index}_name`, Boolean(product.name.trim()))
    clearErrorWhenValid(`product_${index}_weight`, isPositiveNumber(product.weight))
    const price = Number(product.price)
    clearErrorWhenValid(`product_${index}_price`, product.price.trim() === '' || (Number.isFinite(price) && price >= 0))
  })
}, { deep: true })

// ─── Submit Handler ─────────────────────────────────────────────────────────
const handleSubmit = async () => {
  if (isSubmitting.value) return
  if (!validate()) return
  if (hasSelectedRoute.value && isRouteTariffLoading.value) return

  try {
    isSubmitting.value = true
    error.value = null

    const formData = new FormData()

    formData.append('fromOfficeId', fromOfficeId.value)
    formData.append('toOfficeId', toOfficeId.value)
    formData.append('currency', currency.value || 'RUB')
    formData.append('marketName', isNew.value ? marketName.value.trim() : '')
    formData.append('isNew', String(isNew.value))

    // Shipping price
    if (isRouteTariffMissing.value) {
      if (estimatedPrice.value.trim() !== '') {
        formData.append('estimatedPrice', String(estimatedPrice.value))
      }
    } else if (calculatedOrderPrice.value !== null && calculatedOrderPrice.value !== undefined) {
      formData.append('price', String(calculatedOrderPrice.value))
    }

    if (exchangeRate.value !== null && exchangeRate.value !== undefined) {
      formData.append('rate', String(exchangeRate.value))
    }

    if (comment.value && comment.value.trim()) {
      formData.append('comment', comment.value.trim())
    }

    if (invoice.value instanceof File) {
      formData.append('invoice', invoice.value)
    }

    if (flightScheduleId.value) {
      formData.append('flightScheduleId', flightScheduleId.value)
    }

    // Packages JSON serialization
    const packagesPayload = packages.value.map((pkg, idx) => ({
      weight: parseFloat(pkg.weight) || 0,
      length: parseFloat(pkg.length) || 0,
      width: parseFloat(pkg.width) || 0,
      height: parseFloat(pkg.height) || 0,
      sortOrder: idx
    }))
    formData.append('packages', JSON.stringify(packagesPayload))

    // Products JSON serialization
    const productsPayload = products.value.map((prod, idx) => {
      const priceVal = prod.price && prod.price.trim() !== '' ? parseFloat(prod.price) : null
      return {
        name: prod.name.trim(),
        weight: parseFloat(prod.weight) || 0,
        price: priceVal !== null && !isNaN(priceVal) ? priceVal : null,
        tnVedCode: prod.tnVedCode && prod.tnVedCode.trim() ? prod.tnVedCode.trim() : undefined,
        sortOrder: idx
      }
    })
    formData.append('products', JSON.stringify(productsPayload))

    // Customer payload (Unregistered / Guest User)
    formData.append('guestIsIndividual', String(guestIsIndividual.value))

    if (guestIsIndividual.value) {
      if (guestFirstName.value && guestFirstName.value.trim()) {
        formData.append('guestFirstName', guestFirstName.value.trim())
      }
      if (guestLastName.value && guestLastName.value.trim()) {
        formData.append('guestLastName', guestLastName.value.trim())
      }
      if (selectedDocumentType.value) {
        const labels = docTypeLabels[selectedDocumentType.value] || {
          hy: selectedDocumentType.value,
          en: selectedDocumentType.value,
          ru: selectedDocumentType.value
        }
        formData.append('guestHyDocumentType', labels.hy)
        formData.append('guestEnDocumentType', labels.en)
        formData.append('guestRuDocumentType', labels.ru)
      }
      if (guestDocumentNumber.value && guestDocumentNumber.value.trim()) {
        formData.append('guestDocumentNumber', guestDocumentNumber.value.trim())
      }
    } else {
      if (guestCompanyName.value && guestCompanyName.value.trim()) {
        formData.append('guestCompanyName', guestCompanyName.value.trim())
      }
      if (guestTaxpayerId.value && guestTaxpayerId.value.trim()) {
        formData.append('guestTaxpayerId', guestTaxpayerId.value.trim())
      }
    }

    if (guestPhoneNumber.value && guestPhoneNumber.value.trim()) {
      formData.append('guestPhoneNumber', guestPhoneNumber.value.trim())
    }
    if (guestEmail.value && guestEmail.value.trim()) {
      formData.append('guestEmail', guestEmail.value.trim())
    }

    // Guest Receiver
    if (guestReceiverFirstName.value && guestReceiverFirstName.value.trim()) {
      formData.append('guestReceiverFirstName', guestReceiverFirstName.value.trim())
    }
    if (guestReceiverLastName.value && guestReceiverLastName.value.trim()) {
      formData.append('guestReceiverLastName', guestReceiverLastName.value.trim())
    }
    if (guestReceiverPhoneNumber.value && guestReceiverPhoneNumber.value.trim()) {
      formData.append('guestReceiverPhoneNumber', guestReceiverPhoneNumber.value.trim())
    }

    const createdOrder = await ordersService.createByOperator(formData)

    if (createdOrder) {
      emit('success', createdOrder)
      handleClose()
    }
  } catch (err: any) {
    const serverMsg = err?.data?.message || err?.message
    error.value = Array.isArray(serverMsg)
      ? serverMsg.join(', ')
      : (typeof serverMsg === 'string' ? serverMsg : 'Failed to create order by operator.')
  } finally {
    isSubmitting.value = false
  }
}

// ─── Modal Close ────────────────────────────────────────────────────────────
const handleClose = () => {
  if (!isSubmitting.value) {
    emit('close')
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
  if (event.key === 'Escape' && props.isOpen && !isSubmitting.value) {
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

// ─── Watchers & Lifecycle ──────────────────────────────────────────────────
watch(
  () => props.isOpen,
  async (isOpen) => {
    if (isOpen) {
      lockScroll()
      resetForm()
      loadTariffForCurrentRoute()
      fetchExchangeRate()
      await Promise.all([
        fetchOffices(),
        fetchSettings()
      ])
    } else {
      unlockScroll()
      activeRouteKey = ''
      clearRouteTariff()
    }
  },
  { immediate: false }
)

watch(
  [fromOfficeId, toOfficeId],
  () => {
    estimatedPrice.value = ''
    delete errors.estimatedPrice
    loadTariffForCurrentRoute()
  }
)

watch(
  fromOfficeId,
  (newFrom) => {
    if (toOfficeId.value === newFrom) {
      toOfficeId.value = ''
    }
  }
)

onMounted(() => {
  if (props.isOpen) {
    lockScroll()
    fetchExchangeRate()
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
