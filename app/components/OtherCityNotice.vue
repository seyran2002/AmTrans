<template>
  <div
    class="p-2.5 sm:p-3 bg-slate-50/90 border border-slate-200/80 rounded-xl sm:rounded-2xl flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed"
  >
    <div class="p-1 bg-primary/10 rounded-lg text-primary shrink-0 mt-0.5">
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    </div>
    <p class="font-medium">
      {{ t('otherCityNotice.prefix') }}<NuxtLink
        :to="localePath('/contact-us')"
        class="font-semibold text-primary hover:text-primary-dark underline underline-offset-2 transition-colors"
        @click="emit('navigate')"
      >{{ t('otherCityNotice.link') }}</NuxtLink>{{ t('otherCityNotice.suffix') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '~/composables/useI18n'

const emit = defineEmits<{
  (e: 'navigate'): void
}>()

const localePath = useLocalePath()
const { t } = useI18n()
</script>
