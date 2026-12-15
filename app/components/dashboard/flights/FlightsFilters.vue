<template>
  <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/80">
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-end">
      <!-- Search -->
      <div class="sm:col-span-2">
        <BaseInput
          id="flightSearch"
          :model-value="search"
          :label="t('flights.search')"
          :placeholder="t('flights.searchPlaceholder')"
          @update:model-value="$emit('update:search', $event)"
        >
          <template #icon>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0z" />
            </svg>
          </template>
        </BaseInput>
      </div>

      <!-- Origin country filter -->
      <BaseSelect
        id="flightFromCountryFilter"
        :model-value="fromCountryId"
        :options="fromCountryOptions"
        :label="t('flights.fromCountry')"
        @update:model-value="$emit('update:fromCountryId', $event)"
      />

      <!-- Destination country filter -->
      <BaseSelect
        id="flightToCountryFilter"
        :model-value="toCountryId"
        :options="toCountryOptions"
        :label="t('flights.toCountry')"
        @update:model-value="$emit('update:toCountryId', $event)"
      />
    </div>

    <div class="mt-3 sm:mt-4 flex items-center justify-end">
      <button
        type="button"
        :disabled="!hasFilters"
        class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-slate-500 hover:text-primary hover:bg-primary/5"
        @click="$emit('reset')"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2.586a1 1 0 0 1-.293.707l-6.414 6.414a1 1 0 0 0-.293.707V17l-4 4v-6.586a1 1 0 0 0-.293-.707L3.293 7.293A1 1 0 0 1 3 6.586V4z" />
        </svg>
        {{ t('flights.resetFilters') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSelect, { type SelectOption } from '~/components/ui/BaseSelect.vue'
import { useI18n } from '~/composables/useI18n'
import { getCountryName } from '~/composables/useOfficeHelpers'
import type { Country } from '~/types/office'

const props = defineProps<{
  search: string
  fromCountryId: string
  toCountryId: string
  countries: Country[]
  hasFilters: boolean
}>()

defineEmits<{
  (e: 'update:search', value: string): void
  (e: 'update:fromCountryId', value: string): void
  (e: 'update:toCountryId', value: string): void
  (e: 'reset'): void
}>()

const { t, currentLanguage } = useI18n()

const countryOptions = computed<SelectOption[]>(() => {
  return [...props.countries]
    .sort((a, b) =>
      getCountryName(a, currentLanguage.value).localeCompare(
        getCountryName(b, currentLanguage.value)
      )
    )
    .map(country => ({
      value: country.id,
      label: getCountryName(country, currentLanguage.value)
    }))
})

const fromCountryOptions = computed<SelectOption[]>(() => [
  { value: '', label: t('flights.allFromCountries') },
  ...countryOptions.value
])

const toCountryOptions = computed<SelectOption[]>(() => [
  { value: '', label: t('flights.allToCountries') },
  ...countryOptions.value
])
</script>
