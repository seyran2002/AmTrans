<template>
  <div class="bg-bg-primary relative overflow-hidden font-sans selection:bg-secondary/20 selection:text-primary">
    <!-- Ambient Floating Background Accents -->
    <div class="absolute -top-40 -left-40 w-96 h-96 bg-secondary/20 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute top-1/3 -right-40 w-96 h-96 bg-tertiary/10 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute -bottom-40 left-1/3 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none"></div>

    <!-- Main Container -->
    <main class="w-full max-w-md mx-auto px-4 pb-12 sm:pb-24 pt-24 sm:pt-36 z-10">
      <div class="bg-white/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl shadow-primary/10 border border-white/60 relative">
        <!-- Request Form State -->
        <div v-if="!isSubmittedSuccessfully">
          <!-- Card Header -->
          <div class="text-center mb-8">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-800 text-[10px] font-bold mb-3 shadow-xs">
              <span class="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
              <span>{{ t('auth.badge') }}</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-black text-primary tracking-tight">
              {{ t('auth.forgotPassword.title') }}
            </h1>
            <p class="text-sm text-slate-500 mt-2 font-medium max-w-xs mx-auto">
              {{ t('auth.forgotPassword.subtitle') }}
            </p>
          </div>

          <!-- API Error Banner -->
          <AlertBanner v-if="forgotPasswordError" :message="forgotPasswordError" class="mb-6" />

          <!-- Form -->
          <form @submit.prevent="handleSubmit" novalidate class="space-y-4">
            <!-- Email Field -->
            <BaseInput
              id="forgot-email"
              v-model="form.email"
              type="email"
              autocomplete="email"
              :label="t('auth.emailLabel')"
              :placeholder="t('auth.emailPlaceholder')"
              :disabled="isForgotPasswordLoading"
              :required="true"
              :error="emailError"
              :touched="touched.email"
              @blur="touched.email = true"
            >
              <template #icon>
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </template>
            </BaseInput>

            <!-- Submit Button -->
            <div class="pt-2">
              <BaseButton
                type="submit"
                variant="secondary"
                :loading="isForgotPasswordLoading"
                :disabled="isForgotPasswordLoading || isInvalid"
              >
                <span>{{ isForgotPasswordLoading ? t('auth.forgotPassword.submittingButton') : t('auth.forgotPassword.submitButton') }}</span>
                <svg v-if="!isForgotPasswordLoading" class="w-5 h-5 text-white/90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </BaseButton>
            </div>
          </form>

          <!-- Back to Login Link Footer -->
          <div class="pt-6 border-t border-slate-100 text-center mt-6">
            <NuxtLink
              :to="localePath('/auth/login')"
              class="font-bold text-sm text-primary hover:text-tertiary transition-colors inline-flex items-center gap-1.5 focus:outline-none focus:underline"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>{{ t('auth.forgotPassword.backToLogin') }}</span>
            </NuxtLink>
          </div>
        </div>

        <!-- Success Confirmation State -->
        <div v-else class="text-center py-4 space-y-6 animate-fade-in" role="region" :aria-label="t('auth.forgotPassword.successTitle')">
          <!-- Animated Mail Badge -->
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
              {{ t('auth.forgotPassword.successTitle') }}
            </h2>
            <div class="mt-2.5">
              <span class="inline-block px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200/80 break-all select-all">
                {{ form.email }}
              </span>
            </div>
          </div>

          <!-- Instructions Card -->
          <div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-slate-800 text-sm font-medium leading-relaxed shadow-xs text-left sm:text-center">
            {{ t('auth.forgotPassword.successMessage') }}
          </div>

          <!-- Action Buttons -->
          <div class="space-y-3 pt-2">
            <NuxtLink
              :to="localePath('/auth/login')"
              class="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm bg-primary text-white hover:bg-primary/95 transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <span>{{ t('auth.forgotPassword.backToLogin') }}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </NuxtLink>

            <button
              type="button"
              @click="handleTryAnotherEmail"
              class="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-primary transition-colors cursor-pointer rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <span>{{ t('auth.forgotPassword.title') }}</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import { useI18n } from '~/composables/useI18n'
import { useAuth } from '~/composables/useAuth'
import { useAuthValidation } from '~/composables/useAuthValidation'

definePageMeta({
  middleware: 'guest',
  layout: 'guest',
  alias: ['/auth/forgot-password']
})

const { t } = useI18n()
const localePath = useLocalePath()
const { validateEmail } = useAuthValidation()
const {
  forgotPassword,
  isForgotPasswordLoading,
  forgotPasswordError,
  clearPasswordResetState
} = useAuth()

useHead({
  title: 'Forgot Password - AMTRANS',
  meta: [
    { name: 'description', content: 'Reset your AMTRANS account password.' }
  ]
})

const form = reactive({
  email: ''
})

const touched = reactive({
  email: false
})

const isSubmittedSuccessfully = ref(false)

const emailError = computed(() => validateEmail(form.email, t))

const isInvalid = computed(() => {
  if (!form.email) return true
  return Boolean(emailError.value)
})

const handleSubmit = async () => {
  touched.email = true
  if (isInvalid.value) return

  clearPasswordResetState()
  const success = await forgotPassword(form.email)
  if (success) {
    isSubmittedSuccessfully.value = true
  }
}

const handleTryAnotherEmail = () => {
  isSubmittedSuccessfully.value = false
  clearPasswordResetState()
}
</script>
