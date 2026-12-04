<template>
  <section :id="chapter.id" class="scroll-mt-24 space-y-6">
    <!-- Chapter Header -->
    <div class="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-6 sm:p-8 shadow-xs">
      <div class="flex items-center gap-3 mb-3">
        <span class="w-10 h-10 rounded-2xl bg-primary/10 text-primary font-mono font-black text-sm flex items-center justify-center border border-primary/20 shadow-2xs">
          {{ chapter.number }}
        </span>
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            {{ t('howToUse.common.chapter') }} {{ chapter.number }} • {{ chapter.readTime }}
          </span>
          <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {{ chapter.title }}
          </h2>
        </div>
      </div>
      <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-medium mt-2">
        {{ chapter.description }}
      </p>
    </div>

    <!-- Core Rules Grid: Tariffs, Volumetric Weight, Billable Weight, Snapshot -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div class="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
        <div class="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
          1
        </div>
        <h4 class="text-sm font-bold text-slate-900">{{ t('howToUse.ch5.rule1Title') }}</h4>
        <p class="text-xs text-slate-600 leading-relaxed">
          {{ t('howToUse.ch5.rule1Desc') }}
        </p>
      </div>

      <div class="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
        <div class="w-9 h-9 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center font-bold text-xs">
          2
        </div>
        <h4 class="text-sm font-bold text-slate-900">{{ t('howToUse.ch5.rule2Title') }}</h4>
        <p class="text-xs text-slate-600 leading-relaxed font-mono">
          {{ t('howToUse.ch5.rule2Formula') }}
        </p>
        <p class="text-[11px] text-slate-500 leading-relaxed">
          {{ t('howToUse.ch5.rule2Desc') }}
        </p>
      </div>

      <div class="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
        <div class="w-9 h-9 rounded-2xl bg-amber-500/15 text-amber-700 flex items-center justify-center font-bold text-xs">
          3
        </div>
        <h4 class="text-sm font-bold text-slate-900">{{ t('howToUse.ch5.rule3Title') }}</h4>
        <p class="text-xs text-slate-600 leading-relaxed">
          {{ t('howToUse.ch5.rule3Desc') }}
        </p>
      </div>

      <div class="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
        <div class="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs">
          4
        </div>
        <h4 class="text-sm font-bold text-slate-900">{{ t('howToUse.ch5.rule4Title') }}</h4>
        <p class="text-xs text-slate-600 leading-relaxed">
          {{ t('howToUse.ch5.rule4Desc') }}
        </p>
      </div>
    </div>

    <!-- Static shipping cost explanation -->
    <div class="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-6 sm:p-8 shadow-xs space-y-5 sm:space-y-6">
      <div>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/15 text-secondary text-xs font-bold mb-2">
          <span>{{ t('howToUse.ch5.widgetBadge') }}</span>
        </div>
        <h3 class="text-lg sm:text-xl font-bold text-slate-900">
          {{ t('howToUse.ch5.widgetTitle') }}
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
          {{ t('howToUse.ch5.widgetDesc') }}
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
          <div class="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">1</div>
          <h4 class="text-sm font-bold text-slate-900">{{ t('howToUse.ch5.actualStepTitle') }}</h4>
          <p class="text-xs text-slate-600 leading-relaxed">{{ t('howToUse.ch5.actualStepDesc') }}</p>
        </div>

        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
          <div class="w-9 h-9 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center font-bold text-xs">2</div>
          <h4 class="text-sm font-bold text-slate-900">{{ t('howToUse.ch5.volumetricStepTitle') }}</h4>
          <p class="text-xs text-slate-600 leading-relaxed">{{ t('howToUse.ch5.volumetricStepDesc') }}</p>
          <p class="text-xs text-slate-700 leading-relaxed font-mono">{{ t('howToUse.ch5.volumetricStepFormula') }}</p>
        </div>

        <div class="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2.5">
          <div class="w-9 h-9 rounded-2xl bg-amber-500/15 text-amber-700 flex items-center justify-center font-bold text-xs">3</div>
          <h4 class="text-sm font-bold text-slate-900">{{ t('howToUse.ch5.finalPriceStepTitle') }}</h4>
          <p class="text-xs text-slate-600 leading-relaxed">{{ t('howToUse.ch5.finalPriceStepDesc') }}</p>
          <div class="space-y-1.5 text-xs text-slate-700 leading-relaxed font-mono">
            <p>{{ t('howToUse.ch5.billableWeightFormula') }}</p>
            <p>{{ t('howToUse.ch5.shippingPriceFormula') }}</p>
          </div>
        </div>
      </div>

      <p class="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-3 text-xs text-slate-600 leading-relaxed">
        {{ t('howToUse.ch5.policyNote') }}
      </p>
    </div>

    <!-- Section 3: Routes Without Tariffs & Price Estimates Walkthrough -->
    <div class="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-6 sm:p-8 shadow-xs space-y-5">
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold mb-2">
            <span>{{ t('howToUse.ch5.noTariffBadge') }}</span>
          </div>
          <h3 class="text-lg sm:text-xl font-bold text-slate-900">
            {{ t('howToUse.ch5.noTariffTitle') }}
          </h3>
          <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
            {{ t('howToUse.ch5.noTariffDesc') }}
          </p>
        </div>
      </div>

      <!-- Accept / Reject Estimate Flow Interactive Demonstration -->
      <div class="p-3.5 sm:p-5 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-4">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-amber-900 flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
            {{ t('howToUse.ch5.estimateFlowTitle') }}
          </span>
          <span class="text-amber-800/80 font-medium">{{ t('howToUse.ch5.customerActionRequired') }}</span>
        </div>

        <div class="max-w-md mx-auto bg-white rounded-2xl p-4 sm:p-5 border border-amber-200 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{{ t('howToUse.ch5.proposedRate') }}</span>
              <span class="text-lg font-black text-amber-700">3,200 AMD / kg</span>
            </div>
            <div class="text-right">
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{{ t('howToUse.ch5.totalEstimatedCost') }}</span>
              <span class="text-lg font-black text-slate-900">16,000 AMD</span>
            </div>
          </div>

          <p class="text-xs text-slate-600 leading-relaxed">
            {{ t('howToUse.ch5.estimateExplanation') }}
          </p>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
            <div class="flex-1 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <span class="text-xs font-bold text-emerald-800 block">{{ t('howToUse.ch5.acceptEstimate') }}</span>
              <span class="text-[10px] text-emerald-600 block mt-0.5">{{ t('howToUse.ch5.acceptDesc') }}</span>
            </div>
            <div class="flex-1 p-2.5 rounded-xl bg-red-50 border border-red-200 text-center">
              <span class="text-xs font-bold text-red-800 block">{{ t('howToUse.ch5.rejectCancel') }}</span>
              <span class="text-[10px] text-red-600 block mt-0.5">{{ t('howToUse.ch5.rejectDesc') }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tips -->
    <div class="space-y-3">
      <HowToUseExpandableTip
        v-for="(tip, idx) in chapter.tips"
        :key="idx"
        :title="tip.title"
        :content="tip.content"
        :type="tip.type"
      />
    </div>

    <!-- Bottom Navigation -->
    <HowToUseChapterNav
      :prev-chapter="prevChapter"
      :next-chapter="nextChapter"
      @navigate="$emit('navigate', $event)"
    />
  </section>
</template>

<script setup lang="ts">
import { useI18n } from '~/composables/useI18n'
import HowToUseExpandableTip from '../HowToUseExpandableTip.vue'
import HowToUseChapterNav from '../HowToUseChapterNav.vue'
import type { TutorialChapter } from '~/data/how-to-use.data'

const { t } = useI18n()

defineProps<{
  chapter: TutorialChapter
  prevChapter?: TutorialChapter | null
  nextChapter?: TutorialChapter | null
}>()

defineEmits<{
  (e: 'navigate', id: string): void
}>()

</script>
