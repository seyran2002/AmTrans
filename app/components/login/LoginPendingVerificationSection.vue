<template>
  <div class="text-center py-4 space-y-6 [&>.popup]:!mt-0 animate-fade-in" role="region" :aria-label="t('auth.pendingVerification.title')">
    <!-- Animated Mail / Verification Badge -->
    <div class="mx-auto w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/20 shadow-inner relative">
      <div class="absolute inset-0 rounded-full bg-secondary/20 animate-ping"></div>
      <div class="w-14 h-14 bg-gradient-to-tr from-secondary to-amber-500 rounded-full flex items-center justify-center shadow-lg text-white">
        <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>
    </div>

    <!-- Title & Target Email -->
    <div>
      <h2 class="text-2xl font-black text-primary tracking-tight">
        {{ t('auth.pendingVerification.title') }}
      </h2>
      <div class="mt-2.5">
        <span class="inline-block px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200/80 break-all select-all">
          {{ email }}
        </span>
      </div>
    </div>

    <!-- Instructions Message Card -->
    <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-slate-800 text-sm font-medium leading-relaxed shadow-xs text-left sm:text-center">
      {{ t('auth.pendingVerification.message') }}
    </div>

    <!-- Confirmation / Error Feedback -->
    <SuccessBanner
      v-if="resendVerificationSuccess"
      :message="resendVerificationSuccess"
      class="text-left"
    />

    <AlertBanner
      v-if="resendVerificationError"
      :message="resendVerificationError"
      class="text-left"
    />

    <!-- Action Buttons -->
    <div class="space-y-3 pt-2">
      <!-- Resend Verification Email Button -->
      <BaseButton
        variant="primary"
        :disabled="isResendingVerification || cooldownRemaining > 0"
        :loading="isResendingVerification"
        @click="handleResend"
        class="w-full"
      >
        <span v-if="cooldownRemaining > 0">
          {{ t('auth.pendingVerification.resendCooldown').replace('{seconds}', String(cooldownRemaining)) }}
        </span>
        <span v-else-if="isResendingVerification">
          {{ t('auth.pendingVerification.resendingButton') }}
        </span>
        <span v-else>
          {{ t('auth.pendingVerification.resendButton') }}
        </span>
      </BaseButton>

      <!-- Back to Login Form Button -->
      <button
        type="button"
        @click="$emit('back')"
        class="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-primary transition-colors cursor-pointer rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>{{ t('auth.pendingVerification.backToLogin') }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import SuccessBanner from '~/components/ui/SuccessBanner.vue'

interface Props {
  email: string
  t: (key: string) => string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'back'): void
}>()

const {
  resendVerification,
  isResendingVerification,
  resendVerificationError,
  resendVerificationSuccess
} = useAuth()

const cooldownRemaining = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const startCooldown = (seconds = 60) => {
  cooldownRemaining.value = seconds
  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    if (cooldownRemaining.value > 0) {
      cooldownRemaining.value--
    } else {
      if (timer) clearInterval(timer)
      timer = null
    }
  }, 1000)
}

const handleResend = async () => {
  if (cooldownRemaining.value > 0 || isResendingVerification.value) return
  const success = await resendVerification(props.email)
  if (success) {
    startCooldown(60)
  }
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>
