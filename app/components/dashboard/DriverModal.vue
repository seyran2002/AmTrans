<template>
  <Transition name="fade-modal">
    <div
      v-if="isOpen"
      class="popup fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm !mt-0"
      @click.self="handleClose"
    >
      <div
        class="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 transform transition-all animate-scale-up flex flex-col max-h-[calc(100vh-70px)] max-h-[calc(100dvh-70px)] overflow-hidden"
        role="dialog"
        aria-modal="true"
        :aria-label="driver ? t('drivers.editDriver') : t('drivers.addDriver')"
      >
        <!-- Modal Header -->
        <div class="px-4 sm:px-6 py-3 sm:py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
          <div>
            <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {{ driver ? t('drivers.editDriver') : t('drivers.addDriver') }}
            </h3>
            <p class="text-[11px] sm:text-xs text-slate-500 font-medium leading-normal mt-0.5">
              {{ t('drivers.subtitle') }}
            </p>
          </div>
          <button
            type="button"
            @click="handleClose"
            :disabled="isSubmitting"
            class="min-h-[36px] min-w-[36px] p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :aria-label="t('drivers.cancel')"
          >
            <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="flex flex-col flex-1 min-h-0 overflow-hidden" novalidate>
          <!-- Scrollable Body -->
          <div class="px-4 sm:px-6 py-3.5 sm:py-4 space-y-3 sm:space-y-3.5 flex-1 overflow-y-auto overscroll-contain">
            <!-- API Error Banner -->
            <div v-if="error" class="animate-fade-in">
              <AlertBanner :message="error" />
            </div>

            <!-- Name & Surname -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <BaseInput
                id="driverName"
                v-model="form.name"
                :label="t('drivers.name')"
                :placeholder="t('drivers.namePlaceholder')"
                :required="true"
                :error="errors.name"
                :touched="touched.name"
                :disabled="isSubmitting"
                @blur="touched.name = true"
              >
                <template #icon>
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </template>
              </BaseInput>

              <BaseInput
                id="driverSurname"
                v-model="form.surname"
                :label="t('drivers.surname')"
                :placeholder="t('drivers.surnamePlaceholder')"
                :required="false"
                :error="errors.surname"
                :touched="touched.surname"
                :disabled="isSubmitting"
                @blur="touched.surname = true"
              >
                <template #icon>
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </template>
              </BaseInput>
            </div>

            <!-- Phone Number -->
            <BaseInput
              id="driverPhone"
              v-model="form.phone"
              type="tel"
              :label="t('drivers.phone')"
              :placeholder="t('drivers.phonePlaceholder')"
              :required="true"
              :error="errors.phone"
              :touched="touched.phone"
              :disabled="isSubmitting"
              @blur="touched.phone = true"
            >
              <template #icon>
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </template>
            </BaseInput>
          </div>

          <!-- Modal Footer -->
          <div class="px-4 sm:px-6 py-3 sm:py-3.5 border-t border-slate-100 flex items-center justify-end gap-2.5 sm:gap-3 shrink-0 bg-slate-50/70">
            <BaseButton
              type="button"
              variant="outline"
              size="md"
              :block="false"
              :disabled="isSubmitting"
              @click="handleClose"
            >
              {{ t('drivers.cancel') }}
            </BaseButton>

            <BaseButton
              type="submit"
              variant="primary"
              size="md"
              :block="false"
              :loading="isSubmitting"
              :disabled="isSubmitting"
            >
              {{ isSubmitting ? t('drivers.saving') : t('drivers.save') }}
            </BaseButton>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import { useI18n } from '~/composables/useI18n'
import type { Driver, CreateDriverPayload } from '~/types/driver'

const props = defineProps<{
  isOpen: boolean
  driver?: Driver | null
  isSubmitting?: boolean
  error?: string | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: CreateDriverPayload): void
}>()

const { t } = useI18n()

const form = reactive({
  name: '',
  surname: '',
  phone: ''
})

const touched = reactive({
  name: false,
  surname: false,
  phone: false
})

const errors = reactive({
  name: '',
  surname: '',
  phone: ''
})

const resetForm = () => {
  form.name = props.driver?.name || ''
  form.surname = props.driver?.surname || ''
  form.phone = props.driver?.phone || ''
  touched.name = false
  touched.surname = false
  touched.phone = false
  errors.name = ''
  errors.surname = ''
  errors.phone = ''
}

watch(
  () => [props.isOpen, props.driver],
  ([open]) => {
    if (open) {
      resetForm()
    }
  },
  { immediate: true }
)

const validate = (): boolean => {
  touched.name = true
  touched.surname = true
  touched.phone = true

  errors.name = ''
  errors.surname = ''
  errors.phone = ''

  const nameTrimmed = form.name.trim()
  const surnameTrimmed = form.surname.trim()
  const phoneTrimmed = form.phone.trim()

  let valid = true

  if (!nameTrimmed) {
    errors.name = t('drivers.errNameRequired')
    valid = false
  } else if (nameTrimmed.length > 100) {
    errors.name = t('drivers.errNameTooLong')
    valid = false
  }

  if (surnameTrimmed.length > 100) {
    errors.surname = t('drivers.errSurnameTooLong')
    valid = false
  }

  if (!phoneTrimmed) {
    errors.phone = t('drivers.errPhoneRequired')
    valid = false
  } else if (phoneTrimmed.length > 50) {
    errors.phone = t('drivers.errPhoneTooLong')
    valid = false
  }

  return valid
}

const handleSubmit = () => {
  if (props.isSubmitting || !validate()) return

  const payload: CreateDriverPayload = {
    name: form.name.trim(),
    phone: form.phone.trim()
  }

  const trimmedSurname = form.surname.trim()
  if (trimmedSurname) {
    payload.surname = trimmedSurname
  }

  emit('submit', payload)
}

const handleClose = () => {
  if (!props.isSubmitting) {
    emit('close')
  }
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
