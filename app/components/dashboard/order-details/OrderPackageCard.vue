<template>
  <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between pb-3 border-b border-slate-100">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <div>
          <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider">
            {{ t('manageOrders.packageDetails') }}
          </h2>
          <span class="text-xs text-slate-400 font-medium">
            {{ order.marketName }}
          </span>
        </div>
      </div>

      <!-- Operator Edit Button -->
      <button
        v-if="isOperator && !isEditing"
        type="button"
        @click="startEdit"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-primary border border-primary/30 bg-primary/5 hover:bg-primary/10 rounded-xl transition-all"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        {{ t('manageOrders.editPackageDetails') }}
      </button>
    </div>

    <!-- ── PRICING SECTION ──────────────────────────────────────────────── -->
    <div class="space-y-3">
      <!-- 1. PENDING ESTIMATE without estimate: Operator Price Submission Form -->
      <div
        v-if="order.status === 'PENDING_ESTIMATE' && !order.estimatedPrice && !submittedEstimatePrice"
        class="p-5 rounded-3xl bg-gradient-to-br from-amber-500/[0.08] to-primary/[0.04] border-2 border-amber-300 shadow-sm space-y-4"
      >
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-300/80 shadow-2xs">
            <svg class="w-5 h-5 text-amber-700 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {{ t('manageOrders.submitEstimateTitle') }}
            </h3>
            <p class="text-xs text-slate-600 font-medium mt-0.5 leading-relaxed">
              {{ t('manageOrders.submitEstimateSubtitle') }}
            </p>
          </div>
        </div>

        <!-- Estimate Form Error -->
        <div v-if="estimateError" class="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 font-semibold">
          {{ estimateError }}
        </div>

        <!-- Estimate Form Success -->
        <div v-if="estimateSuccessMessage" class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
          {{ estimateSuccessMessage }}
        </div>

        <!-- Estimate Form Input & Submit Action -->
        <form @submit.prevent="handleSubmitEstimate" class="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 pt-1">
          <div class="flex-1 space-y-1">
            <label for="proposed-price-input" class="block text-xs font-bold uppercase tracking-wider text-slate-700">
              {{ t('manageOrders.proposedShippingPrice') }} <span class="text-red-500">*</span>
            </label>
            <div class="relative rounded-2xl">
              <input
                id="proposed-price-input"
                v-model="proposedPriceInput"
                type="number"
                step="any"
                min="1"
                required
                :disabled="isSubmittingEstimate || !isOperator"
                :placeholder="t('manageOrders.proposedPricePlaceholder')"
                class="w-full pl-4 pr-20 py-3 text-sm font-bold rounded-2xl border border-slate-200/90 bg-white text-slate-900 focus:outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all disabled:opacity-60"
              />
              <span class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400">
                AMD/kg
              </span>
            </div>
            <div v-if="previewPriceFromInput" class="text-xs text-amber-800 font-semibold pt-1 flex items-center gap-1.5 flex-wrap">
              <span>{{ t('orders.calculatedShippingPrice') }}:</span>
              <span class="font-bold text-amber-950">{{ formatAmount(previewPriceFromInput) }} AMD</span>
              <span class="text-[11px] text-slate-500">
                ({{ (billableWeight > 0 ? billableWeight : minWeight) }} kg × {{ formatAmount(proposedPriceInput) }} AMD/kg)
              </span>
              <span
                v-if="billableWeight > chargeableWeight || (!billableWeight && chargeableWeight < minWeight)"
                class="text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded whitespace-nowrap"
              >
                min {{ minWeight }} kg
              </span>
            </div>
          </div>

          <BaseButton
            type="submit"
            variant="primary"
            size="sm"
            :loading="isSubmittingEstimate"
            :disabled="isSubmittingEstimate || !isProposedPriceValid || !isOperator"
            class="sm:h-[46px] shrink-0 w-max"
          >
            {{ isSubmittingEstimate ? t('manageOrders.submittingEstimate') : t('manageOrders.submitEstimateBtn') }}
          </BaseButton>
        </form>
      </div>

      <!-- 2. PENDING ESTIMATE with estimate submitted: Waiting for Customer -->
      <div
        v-else-if="order.status === 'PENDING_ESTIMATE' && (order.estimatedPrice || submittedEstimatePrice)"
        class="p-5 rounded-3xl bg-gradient-to-br from-amber-500/10 to-primary/[0.04] border border-amber-300/80 shadow-sm space-y-3"
      >
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
            <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            {{ t('manageOrders.awaitingCustomerApproval') }}
          </span>

          <span class="text-xs text-slate-500 font-medium" v-if="order.estimatedAt">
            {{ t('manageOrders.submittedAt') }}: <strong class="text-slate-700">{{ formatDate(order.estimatedAt) }}</strong>
          </span>
        </div>

        <div class="flex items-baseline justify-between pt-1">
          <div>
            <span class="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
              {{ t('manageOrders.proposedShippingPrice') }}
            </span>
            <div class="flex items-baseline gap-1.5 mt-0.5">
              <span class="text-3xl font-black text-amber-950 tracking-tight">
                {{ formatAmount(calculatedEstimatePrice ?? (order.estimatedPrice || submittedEstimatePrice)) }}
              </span>
              <span class="text-sm font-bold text-amber-800">AMD</span>
            </div>
            <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
              <span v-if="billableWeight > 0" class="text-[11px] text-amber-800/80 font-medium">
                {{ billableWeight }} kg × {{ formatAmount(order.estimatedPrice || submittedEstimatePrice) }} AMD/kg
              </span>
              <span
                v-if="billableWeight > chargeableWeight"
                class="text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded whitespace-nowrap"
              >
                min {{ minWeight }} kg
              </span>
            </div>
          </div>

          <div v-if="order.estimatedBy" class="text-right text-xs text-slate-500">
            <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {{ t('manageOrders.submittedBy') }}
            </span>
            <span class="font-bold text-slate-700">
              {{ [order.estimatedBy.firstName, order.estimatedBy.lastName].filter(Boolean).join(' ') || order.estimatedBy.email }}
            </span>
          </div>
        </div>
      </div>

      <!-- 3. Transit Price (for standard orders) -->
      <div
        v-else-if="effectiveOrderPrice !== null"
        class="p-4 rounded-2xl bg-gradient-to-r from-primary to-primary/80 shadow-sm"
      >
        <div class="flex items-center justify-between gap-2">
          <p class="text-[11px] font-bold text-white/70 uppercase tracking-wider mb-0.5">
            {{ isLockedTariff ? t('orders.lockedPrice') : t('manageOrders.transitPrice') }}
          </p>
          <span
            v-if="isLockedTariff"
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white/15 text-white border border-white/20"
            :title="t('orders.priceLockedAtBooking')"
          >
            <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            {{ t('orders.priceLockedAtBooking') }}
          </span>
        </div>
        <p class="text-xs text-white/60 font-medium mb-2">{{ t('manageOrders.transitPriceHint') }}</p>
        <div class="flex items-baseline gap-1.5">
          <span class="text-xl sm:text-2xl font-black text-white tracking-tight">
            {{ formatAmount(effectiveOrderPrice) }}
          </span>
          <span class="text-sm font-bold text-white/80">AMD</span>
        </div>
      </div>

      <!-- Applied Tariff + Products Total Price side by side -->
      <div class="grid grid-cols-2 gap-2.5">
        <!-- Applied Tariff / Tariff at Booking -->
        <div
          v-if="order.fromOffice && order.toOffice"
          class="p-3 rounded-2xl bg-primary/[0.04] border border-primary/15"
        >
          <div class="flex items-center justify-between gap-1 mb-1">
            <p class="text-[10px] font-bold text-primary uppercase tracking-wider">
              {{ isLockedTariff ? t('orders.tariffAtBooking') : t('manageOrders.appliedTariff') }}
            </p>
            <span
              v-if="isLockedTariff"
              class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800"
              :title="t('orders.priceLockedAtBooking')"
            >
              <svg class="w-2.5 h-2.5 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Locked
            </span>
          </div>
          <div v-if="isRouteTariffLoading && !isLockedTariff" class="flex items-center gap-1.5 text-xs text-slate-400 animate-pulse">
            <svg class="w-3 h-3 animate-spin text-primary shrink-0" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>...</span>
          </div>
          <div v-else-if="appliedTariffRate" class="flex items-baseline gap-1">
            <span class="text-base font-extrabold text-primary">{{ formatAmount(appliedTariffRate) }}</span>
            <span class="text-[11px] font-bold text-primary/70">AMD/kg</span>
          </div>
          <span v-else-if="order.status === 'PENDING_ESTIMATE'" class="text-xs text-amber-700 font-bold">
            -
          </span>
          <span v-else class="text-xs text-slate-400 font-medium">—</span>
        </div>

        <!-- Product(s) Total Price -->
        <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
          <p class="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            {{ t('manageOrders.productPriceLabel') }}
          </p>
          <div class="flex items-baseline gap-1">
            <span class="text-base font-extrabold text-slate-800">{{ formatAmount(totalProductsPrice) }}</span>
            <span class="text-[11px] font-bold text-slate-500">{{ order.currency }}</span>
          </div>
        </div>
      </div>

      <!-- Minimum price notice (matching OrderPriceCalculationCard) -->
      <div
        v-if="minimumPrice !== null"
        class="flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5"
      >
        <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="font-medium">
          {{ t('orders.minimumPrice').replace('{amount}', formatAmount(minimumPrice) + ' AMD').replace('{minWeight}', String(minWeight)) }}
        </span>
      </div>
    </div>

    <!-- ── VIEW MODE ─────────────────────────────────────────────────────── -->
    <template v-if="!isEditing">
      <!-- Store & Condition Information -->
      <div class="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between gap-3 flex-wrap">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <div>
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              {{ t('manageOrders.market') }}
            </span>
            <span class="text-sm font-extrabold text-slate-900 truncate">
              {{ order.marketName || '—' }}
            </span>
          </div>
        </div>

        <!-- Product Condition Badge -->
        <span
          :class="[
            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border shadow-xs',
            order.isNew === false
              ? 'bg-amber-50 text-amber-800 border-amber-200/80'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200/80'
          ]"
        >
          <span
            class="w-1.5 h-1.5 rounded-full"
            :class="order.isNew === false ? 'bg-amber-500' : 'bg-emerald-500'"
          />
          {{ order.isNew === false ? t('orders.productUsed') : t('orders.productNew') }}
        </span>
      </div>

      <!-- ── Products Section (order.products) ─────────────────────────── -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
          <div class="flex items-center gap-2">
            <p class="text-xs font-bold uppercase tracking-wider text-primary/90">
              {{ t('orders.products') }}
            </p>
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
              <svg class="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span>{{ orderProducts.length }} {{ orderProducts.length === 1 ? (t('orders.product') || 'product') : (t('orders.products') || 'products') }}</span>
            </span>
          </div>

          <!-- Currency badge in Products Section -->
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200/80">
            <span class="text-[10px] text-slate-400 font-semibold uppercase">{{ t('orders.currency') }}:</span>
            <span>{{ order.currency || 'USD' }}</span>
          </span>
        </div>

        <!-- Products List -->
        <div class="space-y-2">
          <div
            v-for="(prod, pIdx) in orderProducts"
            :key="prod.id || pIdx"
            class="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-2xl space-y-2.5 transition-all"
          >
            <div class="flex items-start justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-2 min-w-0">
                <span class="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shrink-0 shadow-2xs">
                  {{ pIdx + 1 }}
                </span>
                <span class="text-sm font-bold text-slate-800 break-words">
                  {{ prod.name }}
                </span>
              </div>

              <!-- Product-level TN VED code badge, displayed only when present -->
              <span
                v-if="prod.tnVedCode"
                class="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-800 bg-white border border-slate-200/90 px-2.5 py-1 rounded-xl shadow-2xs"
                :title="t('manageOrders.tnVedCode')"
              >
                <span class="text-[10px] font-semibold text-slate-400 font-sans uppercase">TN VED:</span>
                <span>{{ prod.tnVedCode }}</span>
              </span>
            </div>

            <!-- Product metrics: weight and price -->
            <div class="flex items-center gap-4 text-xs pt-1 border-t border-slate-200/50 flex-wrap">
              <div class="flex items-center gap-1.5">
                <span class="text-slate-400 font-medium">{{ t('orders.weight') }}:</span>
                <span class="font-bold text-slate-700">{{ prod.weight }} kg</span>
              </div>
              <div v-if="prod.price !== undefined && prod.price !== null" class="flex items-center gap-1.5">
                <span class="text-slate-400 font-medium">{{ t('orders.productItemPrice') }}:</span>
                <span class="font-bold text-slate-700">{{ formatAmount(prod.price) }} {{ order.currency }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Packages Section (order.packages) ─────────────────────────── -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
          <div class="flex items-center gap-2">
            <p class="text-xs font-bold uppercase tracking-wider text-primary/90">
              {{ t('orders.dimensions') }}
              <span class="text-slate-400 normal-case font-normal ml-1">(cm / kg)</span>
            </p>
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
              <svg class="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <span>{{ orderPackages.length }} {{ orderPackages.length === 1 ? (t('orders.package') || 'package') : (t('orders.pieces') || 'packages') }}</span>
            </span>
          </div>
        </div>

        <!-- Packages List -->
        <div class="space-y-2">
          <div
            v-for="(pkg, pkgIdx) in orderPackages"
            :key="pkg.id || pkgIdx"
            class="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-2xl space-y-2 transition-all"
          >
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-2">
                <span class="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shrink-0 shadow-2xs">
                  {{ pkgIdx + 1 }}
                </span>
                <span class="text-xs font-bold text-slate-800">
                  {{ t('orders.package') || 'Package' }} #{{ pkgIdx + 1 }}
                </span>
                <span class="text-xs font-semibold text-slate-500">
                  ({{ pkg.length }} × {{ pkg.width }} × {{ pkg.height }} cm)
                </span>
              </div>

              <!-- Live Calculated winnerWeight badge per package -->
              <div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20">
                <span class="text-[10px] text-slate-500 font-normal">{{ t('orders.winnerWeight') }}:</span>
                <span class="font-bold">{{ getPackageWinnerWeight(pkg).toFixed(2) }} kg</span>
              </div>
            </div>

            <!-- 4-col metrics per package -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1 border-t border-slate-200/50">
              <div
                :class="[
                  'p-2 rounded-xl border transition-all',
                  isPackageActualLarger(pkg)
                    ? 'bg-primary/5 border-primary/20 ring-1 ring-primary/15'
                    : 'bg-white/80 border-slate-200/60'
                ]"
              >
                <span
                  class="text-[10px] font-bold uppercase tracking-wider block"
                  :class="isPackageActualLarger(pkg) ? 'text-primary' : 'text-slate-400'"
                >
                  {{ t('orders.weight') }}
                </span>

                <div class="flex items-center justify-between gap-1">
                  <span class="font-extrabold text-slate-800">{{ pkg.weight }} kg</span>
                  <span
                    v-if="isPackageActualLarger(pkg)"
                    class="text-[9px] font-bold text-primary bg-primary/10 px-1 py-0.5 rounded"
                  >
                    {{ t('orders.largerWeightApplied') }}
                  </span>
                </div>
              </div>

              <div class="bg-white/80 p-2 rounded-xl border border-slate-200/60">
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{{ t('manageOrders.dimensions') }}</span>
                <span class="font-extrabold text-slate-800">{{ pkg.length }}×{{ pkg.width }}×{{ pkg.height }} cm</span>
              </div>

              <div
                :class="[
                  'p-2 rounded-xl border transition-all',
                  isPackageVolumetricLarger(pkg)
                    ? 'bg-primary/5 border-primary/20 ring-1 ring-primary/15'
                    : 'bg-white/80 border-slate-200/60'
                ]"
              >
                <span
                  class="text-[10px] font-bold uppercase tracking-wider block"
                  :class="isPackageVolumetricLarger(pkg) ? 'text-primary' : 'text-slate-400'"
                >
                  {{ t('manageOrders.volumetricWeight') }}
                </span>
                <div class="flex items-center justify-between gap-1">
                  <span class="font-extrabold text-primary">{{ getPackageVolumetricWeight(pkg) }} kg</span>
                  <span
                    v-if="isPackageVolumetricLarger(pkg)"
                    class="text-[9px] font-bold text-primary bg-primary/10 px-1 py-0.5 rounded"
                  >
                    {{ t('orders.largerWeightApplied') }}
                  </span>
                </div>
              </div>

              <div class="bg-primary/5 p-2 rounded-xl border border-primary/20">
                <span class="text-[10px] font-bold text-primary uppercase tracking-wider block">{{ t('orders.winnerWeight') }}</span>
                <span class="font-extrabold text-primary">{{ getPackageWinnerWeight(pkg).toFixed(2) }} kg</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Aggregate Metrics Across All Packages ───────────────────────── -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
        <!-- Total Packages -->
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {{ t('orders.totalPackages') }}
          </span>
          <div class="text-base font-extrabold text-slate-900 flex items-baseline gap-1">
            {{ orderPackages.length }} <span class="text-xs font-medium text-slate-400">{{ t('orders.pieces') }}</span>
          </div>
        </div>

        <!-- Total Actual Weight -->
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {{ t('manageOrders.weight') }}
          </span>
          <div class="text-base font-extrabold text-slate-900 flex items-baseline gap-1">
            {{ actualWeight.toFixed(2) }} <span class="text-xs font-medium text-slate-400">kg</span>
          </div>
        </div>

        <!-- Total Volumetric Weight -->
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {{ t('manageOrders.volumetricWeight') }}
          </span>
          <div class="text-base font-extrabold text-slate-900 flex items-baseline gap-1">
            {{ volumetricWeight }} <span class="text-xs font-medium text-slate-400">kg</span>
          </div>
        </div>

        <!-- Billable Weight -->
        <div class="p-3.5 rounded-2xl bg-primary/10 border border-primary/25 space-y-1">
          <div class="flex items-center justify-between gap-1">
            <span class="text-[10px] font-bold text-primary uppercase tracking-wider block">
              {{ t('orders.billableWeight') }}
            </span>
            <span
              v-if="billableWeight > chargeableWeight"
              class="text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded whitespace-nowrap"
            >
              min {{ minWeight }} kg
            </span>
          </div>
          <div class="text-base font-extrabold text-primary flex items-baseline gap-1">
            {{ billableWeight.toFixed(2) }} <span class="text-xs font-medium text-primary/70">kg</span>
          </div>
        </div>
      </div>

      <!-- Optional Comment Callout -->
      <div v-if="order.comment" class="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-1 text-xs">
        <div class="flex items-center gap-1.5 text-amber-900 font-bold uppercase tracking-wider text-[11px]">
          <svg class="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
          </svg>
          <span>{{ t('manageOrders.comment') }}</span>
        </div>
        <p class="text-amber-950 font-medium italic leading-relaxed break-words">
          "{{ order.comment }}"
        </p>
      </div>

      <!-- Attached Invoice Section -->
      <div class="pt-4 border-t border-slate-100">
        <div v-if="order.invoiceUrl" class="space-y-2">
          <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            {{ t('manageOrders.invoice') }}
          </span>
          <a
            :href="order.invoiceUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center justify-between p-3 rounded-2xl bg-primary/5 hover:bg-primary/10 border border-primary/20 transition-all text-primary font-bold text-xs group"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div class="truncate">
                <span class="block truncate">{{ t('manageOrders.downloadInvoice') }}</span>
                <span class="text-[10px] text-slate-400 font-medium block">PDF / Image Document</span>
              </div>
            </div>
            <svg class="w-4 h-4 text-primary shrink-0 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>

        <div v-else class="text-xs text-slate-400 italic py-1">
          {{ t('manageOrders.noInvoice') }}
        </div>
      </div>
    </template>

    <!-- ── EDIT MODE (Operator only) ─────────────────────────────────────── -->
    <template v-else>
      <!-- Edit Error Banner -->
      <div v-if="editError" class="p-3 rounded-2xl bg-red-50/90 border border-red-200/90 text-xs text-red-800 font-medium">
        {{ editError }}
      </div>

      <form @submit.prevent="handleSave" class="space-y-4">
        <!-- Store Name and Condition -->
        <div class="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-3">
          <ProductConditionSwitch
            v-model="editForm.isNew"
            :disabled="isSaving"
          />

          <!-- Market Name (Required if isNew is true) -->
          <div class="space-y-1">
            <label class="block text-xs font-bold uppercase tracking-wider text-primary/90">
              {{ t('orders.marketName') }}
              <span v-if="editForm.isNew" class="text-red-500">*</span>
            </label>
            <input
              v-model="editForm.marketName"
              type="text"
              :placeholder="t('orders.marketNamePlaceholder')"
              :disabled="isSaving"
              class="w-full px-4 py-2.5 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
            />
            <p v-if="editErrors.marketName" class="text-xs text-red-600 font-semibold mt-1">{{ editErrors.marketName }}</p>
          </div>
        </div>

        <!-- ── Dynamic Products List Section ───────────────────────────── -->
        <div class="space-y-3">
          <!-- Header: Title, Total Product Count, and + Add Product Button -->
          <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
            <div class="flex items-center gap-2">
              <p class="text-xs font-bold uppercase tracking-wider text-primary/90">
                {{ t('orders.products') }}
              </p>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
                <svg class="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span>{{ editForm.products.length }} {{ editForm.products.length === 1 ? (t('orders.product') || 'product') : (t('orders.products') || 'products') }}</span>
              </span>
            </div>

            <!-- Add Product Button -->
            <button
              type="button"
              @click="addProduct"
              :disabled="isSaving"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-primary bg-primary/5 hover:bg-primary/10 border border-primary/25 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
              </svg>
              <span>{{ t('orders.addProduct') }}</span>
            </button>
          </div>

          <!-- General products error if any -->
          <p v-if="editErrors.products" class="text-xs text-red-600 font-medium">
            {{ editErrors.products }}
          </p>

          <!-- Currency Selector (Applies to all product prices in this order) -->
          <div class="p-3 bg-slate-50/70 border border-slate-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <label for="editOrderCurrency" class="block text-xs font-bold text-slate-800">
                {{ t('orders.currency') }}
              </label>
              <p class="text-[11px] text-slate-500 mt-0.5">
                {{ t('orders.currencyAppliesToAll') || 'Applies to all product prices in this order' }}
              </p>
            </div>
            <div class="w-full sm:w-44 shrink-0">
              <select
                id="editOrderCurrency"
                v-model="editForm.currency"
                :disabled="isSaving"
                class="w-full px-3 py-2 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="AED">AED</option>
                <option value="RUB">RUB</option>
                <option value="AMD">AMD</option>
              </select>
            </div>
          </div>

          <!-- Product Rows List -->
          <div class="space-y-2.5">
            <div
              v-for="(prod, index) in editForm.products"
              :key="index"
              class="p-3 bg-slate-50/80 border border-slate-200/90 rounded-2xl space-y-2.5 transition-all"
            >
              <!-- Product Row Header -->
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shadow-2xs">
                    {{ index + 1 }}
                  </span>
                  <span class="text-xs font-bold text-slate-800">
                    {{ t('orders.product') || 'Product' }} #{{ index + 1 }}
                  </span>
                </div>

                <!-- Remove product button -->
                <button
                  type="button"
                  @click="removeProduct(index)"
                  :disabled="editForm.products.length <= 1 || isSaving"
                  class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                  :title="t('orders.removeProduct')"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <!-- Product Row Inputs: Name (required), Weight (required), Price (optional), TN VED (optional) -->
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div class="sm:col-span-5 space-y-1">
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {{ t('orders.productItemName') }} <span class="text-red-500">*</span>
                  </label>
                  <input
                    v-model="prod.name"
                    type="text"
                    :placeholder="t('orders.productItemNamePlaceholder')"
                    :disabled="isSaving"
                    class="w-full px-3 py-2 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
                  />
                  <p v-if="editErrors[`product_${index}_name`]" class="text-[10px] text-red-600 font-semibold">{{ editErrors[`product_${index}_name`] }}</p>
                </div>

                <div class="sm:col-span-2 space-y-1">
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {{ t('orders.productItemWeight') }} <span class="text-red-500">*</span>
                  </label>
                  <input
                    v-model="prod.weight"
                    type="number"
                    step="any"
                    min="0"
                    placeholder="kg"
                    :disabled="isSaving"
                    class="w-full px-3 py-2 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
                  />
                  <p v-if="editErrors[`product_${index}_weight`]" class="text-[10px] text-red-600 font-semibold">{{ editErrors[`product_${index}_weight`] }}</p>
                </div>

                <div class="sm:col-span-2 space-y-1">
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {{ t('orders.productItemPrice') }}
                  </label>
                  <input
                    v-model="prod.price"
                    type="number"
                    step="any"
                    min="0"
                    :placeholder="editForm.currency"
                    :disabled="isSaving"
                    class="w-full px-3 py-2 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
                  />
                  <p v-if="editErrors[`product_${index}_price`]" class="text-[10px] text-red-600 font-semibold">{{ editErrors[`product_${index}_price`] }}</p>
                </div>

                <div class="sm:col-span-3 space-y-1">
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {{ t('manageOrders.tnVedCode') }}
                  </label>
                  <input
                    v-model="prod.tnVedCode"
                    type="text"
                    :placeholder="t('manageOrders.tnVedCodePlaceholder')"
                    :disabled="isSaving"
                    class="w-full px-3 py-2 text-sm font-medium font-mono rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ── Dynamic Packages List Section ───────────────────────────── -->
        <div class="space-y-3">
          <!-- Header: Title, Total Package Count, and + Add Package Button -->
          <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
            <div class="flex items-center gap-2">
              <p class="text-xs font-bold uppercase tracking-wider text-primary/90">
                {{ t('orders.dimensions') }}
                <span class="text-slate-400 normal-case font-normal ml-1">(cm / kg)</span>
              </p>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
                <svg class="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <span>{{ editForm.packages.length }} {{ editForm.packages.length === 1 ? (t('orders.package') || 'package') : (t('orders.pieces') || 'packages') }}</span>
              </span>
            </div>

            <!-- Add Package Button -->
            <button
              type="button"
              @click="addPackage"
              :disabled="isSaving"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-primary bg-primary/5 hover:bg-primary/10 border border-primary/25 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
              </svg>
              <span>{{ t('orders.addPackage') }}</span>
            </button>
          </div>

          <!-- General packages error if any -->
          <p v-if="editErrors.packages" class="text-xs text-red-600 font-medium">
            {{ editErrors.packages }}
          </p>

          <!-- Package Rows List -->
          <div class="space-y-2.5">
            <div
              v-for="(pkg, index) in editForm.packages"
              :key="index"
              class="p-3 bg-slate-50/80 border border-slate-200/90 rounded-2xl space-y-2 transition-all"
            >
              <!-- Package Row Header -->
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shadow-2xs">
                    {{ index + 1 }}
                  </span>
                  <span class="text-xs font-bold text-slate-800">
                    {{ t('orders.package') || 'Package' }} #{{ index + 1 }}
                  </span>
                  <!-- Live Calculated winnerWeight inside package row -->
                  <div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20">
                    <span class="text-[10px] text-slate-500 font-normal">{{ t('orders.winnerWeight') }}:</span>
                    <span class="font-bold">{{ getEditPackageWinnerWeight(pkg).toFixed(2) }} kg</span>
                  </div>
                </div>

                <!-- Remove package button -->
                <button
                  type="button"
                  @click="removePackage(index)"
                  :disabled="editForm.packages.length <= 1 || isSaving"
                  class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                  :title="t('orders.removePackage')"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <!-- 4-col inputs: weight, length, width, height -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div class="space-y-1">
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">{{ t('orders.weight') }} (kg) <span class="text-red-500">*</span></label>
                  <input
                    v-model="pkg.weight"
                    type="number"
                    step="any"
                    min="0"
                    placeholder="kg"
                    :disabled="isSaving"
                    class="w-full px-3 py-2 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
                  />
                  <p v-if="editErrors[`package_${index}_weight`]" class="text-[10px] text-red-600 font-semibold">{{ editErrors[`package_${index}_weight`] }}</p>
                </div>
                <div class="space-y-1">
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">{{ t('orders.length') }} (cm) <span class="text-red-500">*</span></label>
                  <input
                    v-model="pkg.length"
                    type="number"
                    step="any"
                    min="0"
                    placeholder="cm"
                    :disabled="isSaving"
                    class="w-full px-3 py-2 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
                  />
                  <p v-if="editErrors[`package_${index}_length`]" class="text-[10px] text-red-600 font-semibold">{{ editErrors[`package_${index}_length`] }}</p>
                </div>
                <div class="space-y-1">
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">{{ t('orders.width') }} (cm) <span class="text-red-500">*</span></label>
                  <input
                    v-model="pkg.width"
                    type="number"
                    step="any"
                    min="0"
                    placeholder="cm"
                    :disabled="isSaving"
                    class="w-full px-3 py-2 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
                  />
                  <p v-if="editErrors[`package_${index}_width`]" class="text-[10px] text-red-600 font-semibold">{{ editErrors[`package_${index}_width`] }}</p>
                </div>
                <div class="space-y-1">
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">{{ t('orders.height') }} (cm) <span class="text-red-500">*</span></label>
                  <input
                    v-model="pkg.height"
                    type="number"
                    step="any"
                    min="0"
                    placeholder="cm"
                    :disabled="isSaving"
                    class="w-full px-3 py-2 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60"
                  />
                  <p v-if="editErrors[`package_${index}_height`]" class="text-[10px] text-red-600 font-semibold">{{ editErrors[`package_${index}_height`] }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Comment -->
        <div class="space-y-1">
          <label class="block text-xs font-bold uppercase tracking-wider text-primary/90">
            {{ t('orders.comment') }}
          </label>
          <textarea
            v-model="editForm.comment"
            :placeholder="t('orders.commentPlaceholder')"
            :disabled="isSaving"
            rows="2"
            class="w-full px-4 py-2.5 text-sm font-medium rounded-xl border border-slate-200/90 bg-white text-slate-800 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all disabled:opacity-60 resize-none"
          />
        </div>

        <!-- Recalculate Price hint + price field -->
        <div
          v-if="recalculatedPrice !== null"
          class="p-3.5 rounded-2xl bg-primary/5 border border-primary/15 flex items-center justify-between text-xs flex-wrap gap-2"
        >
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-medium text-slate-600">{{ t('manageOrders.recalculatePrice') }}:</span>
            <span class="text-slate-500 font-semibold">
              ({{ editBillableWeight?.toFixed(2) }} kg × {{ formatAmount(appliedTariffRate) }} AMD/kg)
            </span>
            <span
              v-if="editBillableWeight !== null && editChargeableWeight !== null && editBillableWeight > editChargeableWeight"
              class="text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded whitespace-nowrap"
            >
              min {{ minWeight }} kg
            </span>
          </div>
          <div class="flex items-baseline gap-1">
            <span class="text-base font-extrabold text-primary">{{ formatAmount(recalculatedPrice) }}</span>
            <span class="text-xs font-bold text-primary/70">AMD</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-3 pt-2">
          <button
            type="button"
            @click="cancelEdit"
            :disabled="isSaving"
            class="flex-1 py-2.5 px-4 rounded-xl border-2 border-slate-200 text-slate-600 text-sm font-bold hover:border-slate-300 transition-all disabled:opacity-50"
          >
            {{ t('manageOrders.cancelEdit') }}
          </button>
          <button
            type="submit"
            :disabled="isSaving"
            class="flex-1 py-2.5 px-4 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <svg v-if="isSaving" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            {{ isSaving ? t('manageOrders.saving') : t('manageOrders.saveChanges') }}
          </button>
        </div>
      </form>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted } from 'vue'
import ProductConditionSwitch from '~/components/ui/ProductConditionSwitch.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import { useI18n } from '~/composables/useI18n'
import { useAuth } from '~/composables/useAuth'
import { useTariffs } from '~/composables/useTariffs'
import { useSystemSettings } from '~/composables/useSystemSettings'
import { useApi } from '~/composables/useApi'
import { ordersService } from '~/services/orders.service'
import {
  calculatePackageWinnerWeight,
  calculateTotalOrderWeights,
  type PackageDimensionInput
} from '~/utils/packageCalculator'
import { roundCurrencyAmount, formatCurrencyAmount } from '~/utils/currency'
import type { Order, OrderProductItem, OrderPackageItem, OrderCurrency } from '~/types/order'

interface Props {
  order: Order
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'updated', order: Order): void
}>()

const { t, currentLanguage } = useI18n()
const { user } = useAuth()
const { getApiUrl } = useApi()
const token = useCookie<string | null>('auth_token')

// ─── Role check ─────────────────────────────────────────────────────────────
const isOperator = computed(() => {
  const role = user.value?.role?.toUpperCase()
  return role === 'OPERATOR' || role === 'ADMIN'
})

// ─── System Settings & Tariff ───────────────────────────────────────────────
const {
  routeTariff,
  isRouteTariffLoading,
  clearRouteTariff,
  fetchTariffByRoute
} = useTariffs()

const {
  volumetricDivisor,
  minWeight,
  fetchSettings
} = useSystemSettings()

// ─── Computed Order Packages & Products for View Mode ────────────────────────
const orderPackages = computed<OrderPackageItem[]>(() => {
  if (props.order.packages && Array.isArray(props.order.packages) && props.order.packages.length > 0) {
    return props.order.packages
  }
  return []
})

const orderProducts = computed<OrderProductItem[]>(() => {
  if (props.order.products && Array.isArray(props.order.products) && props.order.products.length > 0) {
    return props.order.products
  }
  return []
})

// Summed products price for view mode header
const totalProductsPrice = computed<number | null>(() => {
  if (orderProducts.value.length > 0) {
    const prices = orderProducts.value
      .map(p => (p.price !== undefined && p.price !== null ? Number(p.price) : null))
      .filter((p): p is number => p !== null && !isNaN(p))
    if (prices.length > 0) {
      return prices.reduce((sum, p) => sum + p, 0)
    }
  }
  if (props.order.productPrice !== undefined && props.order.productPrice !== null) {
    return Number(props.order.productPrice)
  }
  return null
})

// ─── Aggregate Weights (View Mode) ──────────────────────────────────────────
const orderWeights = computed(() => {
  return calculateTotalOrderWeights(orderPackages.value, volumetricDivisor.value || 6000)
})

const actualWeight = computed<number>(() => {
  return orderWeights.value.totalActualWeight
})

const numericVolumetricWeight = computed<number>(() => {
  return orderWeights.value.totalVolumetricWeight
})

const volumetricWeight = computed<string>(() => {
  return orderWeights.value.totalVolumetricWeight.toFixed(2)
})

// Chargeable weight across all packages (sum of winnerWeight)
const chargeableWeight = computed<number>(() => {
  return Math.round(orderWeights.value.totalWinnerWeight * 100) / 100
})

// Billable weight: dynamic with centralized minimum weight policy
const billableWeight = computed<number>(() => {
  if (chargeableWeight.value > 0) {
    return Math.max(chargeableWeight.value, minWeight.value)
  }
  return 0
})

// Per-package weight helper functions
const getPackageWinnerWeight = (pkg: OrderPackageItem | PackageDimensionInput): number => {
  return calculatePackageWinnerWeight(pkg, volumetricDivisor.value || 6000).winnerWeight
}

const getPackageVolumetricWeight = (pkg: OrderPackageItem | PackageDimensionInput): string => {
  return calculatePackageWinnerWeight(pkg, volumetricDivisor.value || 6000).volumetricWeight.toFixed(2)
}

const isPackageActualLarger = (pkg: OrderPackageItem | PackageDimensionInput): boolean => {
  const res = calculatePackageWinnerWeight(pkg, volumetricDivisor.value || 6000)
  return res.actualWeight > 0 && res.volumetricWeight > 0 && res.actualWeight >= res.volumetricWeight
}

const isPackageVolumetricLarger = (pkg: OrderPackageItem | PackageDimensionInput): boolean => {
  const res = calculatePackageWinnerWeight(pkg, volumetricDivisor.value || 6000)
  return res.actualWeight > 0 && res.volumetricWeight > 0 && res.volumetricWeight > res.actualWeight
}

// ─── Tariff & Pricing Logic ─────────────────────────────────────────────────
const isLockedTariff = computed<boolean>(() => {
  return Boolean(props.order.tariffRateAtBooking && Number(props.order.tariffRateAtBooking) > 0)
})

const effectiveOrderPrice = computed<number | null>(() => {
  const p = props.order.totalPrice ?? props.order.price
  if (p !== undefined && p !== null && !isNaN(Number(p))) {
    return roundCurrencyAmount(p, 'AMD')
  }
  return null
})

const submittedEstimatePrice = ref<number | null>(null)

// Applied tariff rate per kg (locked tariffRateAtBooking first, then routeTariff or estimatedPrice)
const appliedTariffRate = computed<number | string | null>(() => {
  if (props.order.tariffRateAtBooking && Number(props.order.tariffRateAtBooking) > 0) {
    return props.order.tariffRateAtBooking
  }
  if (routeTariff.value?.pricePerKg) {
    return routeTariff.value.pricePerKg
  }
  if (props.order.status === 'PENDING_ESTIMATE') {
    return props.order.estimatedPrice || submittedEstimatePrice.value
  }
  return props.order.estimatedPrice || null
})

// Calculate shipping price using estimatedPrice and billableWeight
const calculatedEstimatePrice = computed<number | null>(() => {
  const rate = Number(props.order.estimatedPrice || submittedEstimatePrice.value)
  if (!rate || rate <= 0) return null
  const weight = billableWeight.value
  if (!weight || weight <= 0) return null
  return roundCurrencyAmount(weight * rate, 'AMD')
})

// Minimum price notice
const minimumPrice = computed<number | null>(() => {
  const rate = parseFloat(String(appliedTariffRate.value))
  if (isNaN(rate) || rate <= 0) return null
  return roundCurrencyAmount(rate * minWeight.value, 'AMD')
})

// Load tariff on mount whenever fromOffice and toOffice are present
const loadTariff = async () => {
  if (isLockedTariff.value) return
  const fromId = props.order.fromOffice?.id || props.order.fromOfficeId
  const toId = props.order.toOffice?.id || props.order.toOfficeId
  if (fromId && toId && fromId !== toId) {
    clearRouteTariff()
    await fetchTariffByRoute(fromId, toId)
  }
}

onMounted(async () => {
  await Promise.all([loadTariff(), fetchSettings()])
})

// ─── Formatting ──────────────────────────────────────────────────────────────
const formatAmount = (value?: number | string | null, currency: string = 'AMD'): string => {
  if (value === undefined || value === null || value === '' || value == '0') return '-'
  return formatCurrencyAmount(value, currency, false)
}

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString(
    currentLanguage.value === 'hy' ? 'hy-AM' : currentLanguage.value === 'ru' ? 'ru-RU' : 'en-US',
    { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
  )
}

// ─── Estimate Submission State (Operator only) ──────────────────────────────
const proposedPriceInput = ref<string>('')
const isSubmittingEstimate = ref<boolean>(false)
const estimateError = ref<string | null>(null)
const estimateSuccessMessage = ref<string | null>(null)

const isProposedPriceValid = computed(() => {
  const val = parseFloat(proposedPriceInput.value)
  return !isNaN(val) && val > 0
})

const previewPriceFromInput = computed<number | null>(() => {
  const val = parseFloat(proposedPriceInput.value)
  if (isNaN(val) || val <= 0) return null
  const weight = billableWeight.value > 0 ? billableWeight.value : minWeight.value
  return roundCurrencyAmount(weight * val, 'AMD')
})

const handleSubmitEstimate = async () => {
  if (isSubmittingEstimate.value) return
  estimateError.value = null
  estimateSuccessMessage.value = null

  const priceNum = parseFloat(proposedPriceInput.value)
  if (isNaN(priceNum) || priceNum <= 0) {
    estimateError.value = t('manageOrders.errPositivePriceRequired')
    return
  }

  isSubmittingEstimate.value = true
  try {
    const weight = billableWeight.value > 0 ? billableWeight.value : minWeight.value
    const calculatedPrice = Math.round(weight * priceNum * 100) / 100

    const updated = await ordersService.submitEstimate(props.order.id, {
      estimatedPrice: priceNum,
      price: calculatedPrice
    })

    submittedEstimatePrice.value = priceNum
    estimateSuccessMessage.value = t('manageOrders.estimateSubmittedSuccess')
    proposedPriceInput.value = ''
    emit('updated', updated)
  } catch (err: any) {
    const serverMsg = err?.data?.message || err?.response?._data?.message || err?.message
    estimateError.value = Array.isArray(serverMsg)
      ? serverMsg.join(', ')
      : (typeof serverMsg === 'string' ? serverMsg : 'Failed to submit price estimate.')
  } finally {
    isSubmittingEstimate.value = false
  }
}

// ─── Edit Mode State ─────────────────────────────────────────────────────────
interface EditProductRow {
  name: string
  weight: string
  price: string
  tnVedCode: string
}

interface EditPackageRow {
  weight: string
  length: string
  width: string
  height: string
}

const isEditing = ref(false)
const isSaving = ref(false)
const editError = ref<string | null>(null)

const editForm = reactive({
  marketName: '',
  currency: 'USD' as OrderCurrency,
  isNew: true,
  comment: '',
  products: [] as EditProductRow[],
  packages: [] as EditPackageRow[]
})

const editErrors = reactive<Record<string, string>>({})

const addProduct = () => {
  editForm.products.push({
    name: '',
    weight: '',
    price: '',
    tnVedCode: ''
  })
}

const removeProduct = (index: number) => {
  if (editForm.products.length > 1) {
    editForm.products.splice(index, 1)
  }
}

const addPackage = () => {
  editForm.packages.push({
    weight: '',
    length: '',
    width: '',
    height: ''
  })
}

const removePackage = (index: number) => {
  if (editForm.packages.length > 1) {
    editForm.packages.splice(index, 1)
  }
}

const getEditPackageWinnerWeight = (pkg: EditPackageRow): number => {
  return calculatePackageWinnerWeight(pkg, volumetricDivisor.value || 6000).winnerWeight
}

const startEdit = () => {
  editForm.marketName = props.order.marketName || ''
  editForm.currency = props.order.currency || 'USD'
  editForm.isNew = props.order.isNew !== undefined ? props.order.isNew : true
  editForm.comment = props.order.comment || ''

  // Populate products
  if (props.order.products && Array.isArray(props.order.products) && props.order.products.length > 0) {
    editForm.products = props.order.products.map(p => ({
      name: p.name || '',
      weight: p.weight !== undefined && p.weight !== null ? String(p.weight) : '',
      price: p.price !== undefined && p.price !== null ? String(p.price) : '',
      tnVedCode: p.tnVedCode || ''
    }))
  } else {
    editForm.products = [{ name: '', weight: '', price: '', tnVedCode: '' }]
  }

  // Populate packages
  if (props.order.packages && Array.isArray(props.order.packages) && props.order.packages.length > 0) {
    editForm.packages = props.order.packages.map(pkg => ({
      weight: pkg.weight !== undefined && pkg.weight !== null ? String(pkg.weight) : '',
      length: pkg.length !== undefined && pkg.length !== null ? String(pkg.length) : '',
      width: pkg.width !== undefined && pkg.width !== null ? String(pkg.width) : '',
      height: pkg.height !== undefined && pkg.height !== null ? String(pkg.height) : ''
    }))
  } else {
    editForm.packages = [{ weight: '', length: '', width: '', height: '' }]
  }

  Object.keys(editErrors).forEach(k => delete editErrors[k])
  editError.value = null
  isEditing.value = true
}

const cancelEdit = () => {
  isEditing.value = false
  editError.value = null
  Object.keys(editErrors).forEach(k => delete editErrors[k])
}

// ─── Recalculated price in Edit Mode ─────────────────────────────────────────
const editOrderWeights = computed(() => {
  return calculateTotalOrderWeights(editForm.packages, volumetricDivisor.value || 6000)
})

const editChargeableWeight = computed<number | null>(() => {
  if (!isEditing.value) return null
  return Math.round(editOrderWeights.value.totalWinnerWeight * 100) / 100
})

const editBillableWeight = computed<number | null>(() => {
  if (!isEditing.value || editChargeableWeight.value === null) return null
  return editChargeableWeight.value > 0 ? Math.max(editChargeableWeight.value, minWeight.value) : minWeight.value
})

const recalculatedPrice = computed<number | null>(() => {
  const currentRate = appliedTariffRate.value
  if (!isEditing.value || !currentRate || editBillableWeight.value === null) return null
  const rate = parseFloat(String(currentRate))
  if (isNaN(rate) || rate <= 0) return null
  return roundCurrencyAmount(editBillableWeight.value * rate, 'AMD')
})

// ─── Validation ──────────────────────────────────────────────────────────────
const validate = (): boolean => {
  Object.keys(editErrors).forEach(k => delete editErrors[k])
  let valid = true

  if (editForm.isNew && !editForm.marketName.trim()) {
    editErrors.marketName = t('orders.errMarketNameRequired')
    valid = false
  }

  if (!editForm.products || editForm.products.length === 0) {
    editErrors.products = t('orders.errProductRequired') || 'At least one product is required'
    valid = false
  } else {
    editForm.products.forEach((prod, index) => {
      if (!prod.name || !prod.name.trim()) {
        editErrors[`product_${index}_name`] = t('orders.errProductNameRequired') || 'Product name is required'
        valid = false
      }
      const weight = parseFloat(prod.weight)
      if (!prod.weight || isNaN(weight) || weight <= 0) {
        editErrors[`product_${index}_weight`] = t('orders.errProductWeightRequired') || 'A valid product weight is required'
        valid = false
      }
      if (prod.price && `${prod.price}`.trim() !== '') {
        const price = parseFloat(prod.price)
        if (isNaN(price) || price < 0) {
          editErrors[`product_${index}_price`] = t('orders.errProductPriceInvalid') || 'Product price must be non-negative'
          valid = false
        }
      }
    })
  }

  if (!editForm.packages || editForm.packages.length === 0) {
    editErrors.packages = t('orders.errPackageRequired') || 'At least one package is required'
    valid = false
  } else {
    editForm.packages.forEach((pkg, index) => {
      const weight = parseFloat(pkg.weight)
      if (!pkg.weight || isNaN(weight) || weight <= 0) {
        editErrors[`package_${index}_weight`] = t('orders.errWeightRequired')
        valid = false
      }
      const length = parseFloat(pkg.length)
      if (!pkg.length || isNaN(length) || length <= 0) {
        editErrors[`package_${index}_length`] = t('orders.errLengthRequired')
        valid = false
      }
      const width = parseFloat(pkg.width)
      if (!pkg.width || isNaN(width) || width <= 0) {
        editErrors[`package_${index}_width`] = t('orders.errWidthRequired')
        valid = false
      }
      const height = parseFloat(pkg.height)
      if (!pkg.height || isNaN(height) || height <= 0) {
        editErrors[`package_${index}_height`] = t('orders.errHeightRequired')
        valid = false
      }
    })
  }

  return valid
}

// ─── Save Changes ────────────────────────────────────────────────────────────
const handleSave = async () => {
  if (isSaving.value) return
  if (!validate()) return

  isSaving.value = true
  editError.value = null

  try {
    const productItems: OrderProductItem[] = editForm.products.map((prod, idx) => {
      const priceVal = prod.price && String(prod.price).trim() !== '' ? parseFloat(String(prod.price)) : null
      return {
        name: prod.name.trim(),
        weight: parseFloat(String(prod.weight)) || 0,
        price: priceVal !== null && !isNaN(priceVal) ? priceVal : null,
        tnVedCode: prod.tnVedCode?.trim() || null,
        sortOrder: idx
      }
    })

    const packageItems: OrderPackageItem[] = editForm.packages.map((pkg, idx) => ({
      weight: parseFloat(String(pkg.weight)) || 0,
      length: parseFloat(String(pkg.length)) || 0,
      width: parseFloat(String(pkg.width)) || 0,
      height: parseFloat(String(pkg.height)) || 0,
      sortOrder: idx
    }))

    const formData = new FormData()
    formData.append('marketName', editForm.isNew ? editForm.marketName.trim() : '')
    formData.append('currency', editForm.currency)
    formData.append('isNew', String(editForm.isNew))
    formData.append('comment', editForm.comment.trim())
    formData.append('products', JSON.stringify(productItems))
    formData.append('packages', JSON.stringify(packageItems))

    // Include recalculated shipping price if available
    if (recalculatedPrice.value !== null) {
      formData.append('price', String(recalculatedPrice.value))
    }

    const baseUrl = getApiUrl()
    const headers: Record<string, string> = {}
    if (token.value) {
      headers['Authorization'] = `Bearer ${token.value}`
    }

    const response = await fetch(`${baseUrl}/orders/${props.order.id}`, {
      method: 'PATCH',
      headers,
      body: formData
    })

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}))
      const msg = errBody?.message
      editError.value = Array.isArray(msg)
        ? msg.join(', ')
        : (typeof msg === 'string' ? msg : 'Failed to update order.')
      return
    }

    const updatedOrder: Order = await response.json()
    isEditing.value = false
    emit('updated', updatedOrder)
  } catch (err: any) {
    const msg = err?.data?.message || err?.message || 'Failed to update order.'
    editError.value = Array.isArray(msg) ? msg.join(', ') : String(msg)
  } finally {
    isSaving.value = false
  }
}
</script>
