<template>
  <Transition name="fade-modal">
    <div
      v-if="isOpen"
      class="popup fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm !mt-0"
      @click.self="handleClose"
    >
      <div
        class="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-100 transform transition-all animate-scale-up flex flex-col max-h-[calc(100vh-70px)] max-h-[calc(100dvh-70px)] overflow-hidden"
        role="dialog"
        aria-modal="true"
        :aria-label="flight ? t('flights.editFlight') : t('flights.addFlight')"
      >
        <!-- Header -->
        <div class="px-4 sm:px-6 py-3 sm:py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
          <div>
            <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {{ flight ? t('flights.editFlight') : t('flights.addFlight') }}
            </h3>
            <p class="text-[11px] sm:text-xs text-slate-500 font-medium leading-normal mt-0.5">
              {{ t('flights.formSubtitle') }}
            </p>
          </div>
          <button
            type="button"
            :disabled="isSubmitting"
            class="min-h-[36px] min-w-[36px] p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :aria-label="t('flights.cancel')"
            @click="handleClose"
          >
            <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Form -->
        <form class="flex flex-col flex-1 min-h-0 overflow-hidden" novalidate @submit.prevent="handleSubmit">
          <div class="px-4 sm:px-6 py-3.5 sm:py-4 space-y-4 flex-1 overflow-y-auto overscroll-contain">
            <div v-if="error" class="animate-fade-in">
              <AlertBanner :message="error" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <!-- Origin -->
              <BaseSelect
                id="flightFromCountry"
                v-model="form.fromCountryId"
                :options="countryOptions"
                :label="t('flights.fromCountry')"
                :placeholder="t('flights.fromCountryPlaceholder')"
                :required="true"
                :disabled="isSubmitting"
                :error="errors.fromCountryId"
              />
              <BaseInput
                id="flightFromCity"
                v-model="form.fromCity"
                :label="t('flights.fromCity')"
                :placeholder="t('flights.fromCityPlaceholder')"
                :disabled="isSubmitting"
              />

              <!-- Destination -->
              <BaseSelect
                id="flightToCountry"
                v-model="form.toCountryId"
                :options="countryOptions"
                :label="t('flights.toCountry')"
                :placeholder="t('flights.toCountryPlaceholder')"
                :required="true"
                :disabled="isSubmitting"
                :error="errors.toCountryId"
              />
              <BaseInput
                id="flightToCity"
                v-model="form.toCity"
                :label="t('flights.toCity')"
                :placeholder="t('flights.toCityPlaceholder')"
                :disabled="isSubmitting"
              />
            </div>
          </div>

          <!-- Footer -->
          <div class="px-4 sm:px-6 py-3 sm:py-3.5 border-t border-slate-100 flex items-center justify-end gap-2.5 sm:gap-3 shrink-0 bg-slate-50/70">
            <BaseButton
              type="button"
              variant="outline"
              size="md"
              :block="false"
              :disabled="isSubmitting"
              @click="handleClose"
            >
              {{ t('flights.cancel') }}
            </BaseButton>

            <BaseButton
              type="submit"
              variant="primary"
              size="md"
              :block="false"
              :loading="isSubmitting"
              :disabled="isSubmitting"
            >
              {{ isSubmitting ? t('flights.saving') : t('flights.save') }}
            </BaseButton>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseSelect, { type SelectOption } from '~/components/ui/BaseSelect.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import { useI18n } from '~/composables/useI18n'
import { getCountryName } from '~/composables/useOfficeHelpers'
import type { Country } from '~/types/office'
import type { Flight, CreateFlightPayload } from '~/types/flight'

const props = defineProps<{
  isOpen: boolean
  flight?: Flight | null
  countries: Country[]
  isSubmitting?: boolean
  error?: string | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: CreateFlightPayload): void
}>()

const { t, currentLanguage } = useI18n()

const form = reactive({
  fromCountryId: '',
  fromCity: '',
  toCountryId: '',
  toCity: ''
})

const errors = reactive({
  fromCountryId: '',
  toCountryId: ''
})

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

const resetForm = () => {
  form.fromCountryId = props.flight?.fromCountryId || ''
  form.fromCity = props.flight?.fromCity || ''
  form.toCountryId = props.flight?.toCountryId || ''
  form.toCity = props.flight?.toCity || ''
  errors.fromCountryId = ''
  errors.toCountryId = ''
}

watch(
  () => [props.isOpen, props.flight],
  ([open]) => {
    if (open) resetForm()
  },
  { immediate: true }
)

const validate = (): boolean => {
  errors.fromCountryId = form.fromCountryId ? '' : t('flights.errFromCountryRequired')
  errors.toCountryId = form.toCountryId ? '' : t('flights.errToCountryRequired')

  return !errors.fromCountryId && !errors.toCountryId
}

const handleSubmit = () => {
  if (props.isSubmitting || !validate()) return

  emit('submit', {
    fromCountryId: form.fromCountryId,
    fromCity: form.fromCity.trim() || null,
    toCountryId: form.toCountryId,
    toCity: form.toCity.trim() || null
  })
}

const handleClose = () => {
  if (!props.isSubmitting) emit('close')
}
</script>

<style scoped>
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
