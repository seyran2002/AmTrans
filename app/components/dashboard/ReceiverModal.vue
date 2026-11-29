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
        :aria-label="receiver ? t('receivers.editReceiver') : t('receivers.addReceiver')"
      >
        <!-- Modal Header (Fixed at Top) -->
        <div class="px-4 sm:px-6 py-3 sm:py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
          <div>
            <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {{ receiver ? t('receivers.editReceiver') : t('receivers.addReceiver') }}
            </h3>
            <p class="text-[11px] sm:text-xs text-slate-500 font-medium leading-normal mt-0.5">
              {{ receiver ? t('receivers.edit') : t('receivers.addReceiver') }}
            </p>
          </div>
          <button
            type="button"
            @click="handleClose"
            :disabled="isSubmitting"
            class="min-h-[36px] min-w-[36px] p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :aria-label="t('receivers.cancel')"
          >
            <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Form (Wraps Scrollable Body + Fixed Footer) -->
        <form @submit.prevent="handleSubmit" class="flex flex-col flex-1 min-h-0 overflow-hidden">
          <!-- Scrollable Body Area -->
          <div class="px-4 sm:px-6 py-3.5 sm:py-4 space-y-3 sm:space-y-3.5 flex-1 overflow-y-auto overscroll-contain">
            <!-- Alert Error Banner inside Modal -->
            <div v-if="error" class="animate-fade-in">
              <AlertBanner :message="error" />
            </div>

            <!-- First Name & Last Name -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <BaseInput
                id="receiverFirstName"
                v-model="form.firstName"
                :label="t('receivers.firstName')"
                :placeholder="t('receivers.firstNamePlaceholder')"
                :required="true"
                :error="errors.firstName"
                :disabled="isSubmitting"
              >
                <template #icon>
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </template>
              </BaseInput>

              <BaseInput
                id="receiverLastName"
                v-model="form.lastName"
                :label="t('receivers.lastName')"
                :placeholder="t('receivers.lastNamePlaceholder')"
                :required="true"
                :error="errors.lastName"
                :disabled="isSubmitting"
              >
                <template #icon>
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </template>
              </BaseInput>
            </div>

            <!-- Phone Number -->
            <PhoneInput
              v-model="form.phoneNumber"
              :label="t('receivers.phoneNumber')"
              :placeholder="'+374 99 123456'"
              :required="true"
              :error="errors.phoneNumber"
            />
          </div>

          <!-- Modal Footer (Fixed at Bottom) -->
          <div class="px-4 sm:px-6 py-2.5 sm:py-3 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-2.5 shrink-0">
            <BaseButton
              type="button"
              variant="outline"
              size="sm"
              :block="false"
              class="!min-h-[36px] !py-1.5 !px-4 text-xs"
              :disabled="isSubmitting"
              @click="handleClose"
            >
              {{ t('receivers.cancel') }}
            </BaseButton>

            <BaseButton
              type="submit"
              variant="primary"
              size="sm"
              :block="false"
              class="!min-h-[36px] !py-1.5 !px-5 text-xs"
              :loading="isSubmitting"
              :disabled="isSubmitting"
            >
              {{ isSubmitting ? t('receivers.saving') : t('receivers.save') }}
            </BaseButton>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { reactive, watch, onMounted, onUnmounted } from 'vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import PhoneInput from '~/components/ui/PhoneInput.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import { useI18n } from '~/composables/useI18n'
import type { Receiver, CreateReceiverPayload } from '~/types/receiver'

const props = defineProps<{
  isOpen: boolean
  receiver?: Receiver | null
  isSubmitting?: boolean
  error?: string | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: CreateReceiverPayload): void
}>()

const { t } = useI18n()


const form = reactive({
  firstName: '',
  lastName: '',
  phoneNumber: ''
})

const errors = reactive<Record<string, string>>({})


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

// ─── Watchers & Lifecycle ──────────────────────────────────────────────────
watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      lockScroll()
      Object.keys(errors).forEach(key => delete errors[key])
      if (props.receiver) {
        form.firstName = props.receiver.firstName || ''
        form.lastName = props.receiver.lastName || ''
        form.phoneNumber = props.receiver.phoneNumber || ''
      } else {
        form.firstName = ''
        form.lastName = ''
        form.phoneNumber = ''
      }
    } else {
      unlockScroll()
    }
  },
  { immediate: true }
)

onMounted(() => {
  if (props.isOpen) {
    lockScroll()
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

const validate = (): boolean => {
  Object.keys(errors).forEach(key => delete errors[key])
  let isValid = true

  if (!form.firstName.trim()) {
    errors.firstName = t('receivers.errFirstName')
    isValid = false
  }

  if (!form.lastName.trim()) {
    errors.lastName = t('receivers.errLastName')
    isValid = false
  }

  if (!form.phoneNumber.trim()) {
    errors.phoneNumber = t('receivers.errPhone')
    isValid = false
  }

  return isValid
}

const handleSubmit = () => {
  if (props.isSubmitting) return
  if (!validate()) return

  emit('submit', {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    phoneNumber: form.phoneNumber.trim()
  })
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
