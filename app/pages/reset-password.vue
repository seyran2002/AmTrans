<template>
  <div class="bg-bg-primary relative overflow-hidden font-sans selection:bg-secondary/20 selection:text-primary">
    <!-- Ambient Floating Background Accents -->
    <div class="absolute -top-40 -left-40 w-96 h-96 bg-secondary/20 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute top-1/3 -right-40 w-96 h-96 bg-tertiary/10 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute -bottom-40 left-1/3 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none"></div>

    <!-- Main Container -->
    <main class="w-full max-w-md mx-auto px-4 pb-12 sm:pb-24 pt-24 sm:pt-36 z-10">
      <div class="bg-white/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl shadow-primary/10 border border-white/60 relative">
        
        <!-- 1. Invalid or Expired Token State -->
        <div v-if="!hasToken || isResetTokenInvalid" class="text-center py-4 space-y-6 animate-fade-in" role="region" :aria-label="t('auth.resetPassword.invalidTokenTitle')">
          <div class="mx-auto w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center border border-rose-500/20 shadow-inner relative">
            <div class="w-14 h-14 bg-gradient-to-tr from-rose-500 to-amber-500 rounded-full flex items-center justify-center shadow-lg text-white">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>

          <div>
            <h2 class="text-2xl font-black text-primary tracking-tight">
              {{ t('auth.resetPassword.invalidTokenTitle') }}
            </h2>
          </div>

          <div class="p-4 rounded-2xl bg-rose-50/80 border border-rose-200/80 text-slate-800 text-sm font-medium leading-relaxed shadow-xs text-left sm:text-center">
            {{ t('auth.resetPassword.invalidTokenMessage') }}
          </div>

          <div class="space-y-3 pt-2">
            <NuxtLink
              :to="localePath('/forgot-password')"
              class="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm bg-primary text-white hover:bg-primary/95 transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <span>{{ t('auth.resetPassword.requestNewLink') }}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </NuxtLink>

            <NuxtLink
              :to="localePath('/auth/login')"
              class="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-primary transition-colors cursor-pointer rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>{{ t('auth.forgotPassword.backToLogin') }}</span>
            </NuxtLink>
          </div>
        </div>

        <!-- 2. Reset Successful State -->
        <div v-else-if="isResetSuccessfully" class="text-center py-4 space-y-6 animate-fade-in" role="region" :aria-label="t('auth.resetPassword.successTitle')">
          <div class="mx-auto w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 shadow-inner relative">
            <div class="w-14 h-14 bg-gradient-to-tr from-emerald-500 to-teal-600 rounded-full flex items-center justify-center shadow-lg text-white">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          <div>
            <h2 class="text-2xl font-black text-primary tracking-tight">
              {{ t('auth.resetPassword.successTitle') }}
            </h2>
          </div>

          <div class="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 text-slate-800 text-sm font-medium leading-relaxed shadow-xs text-left sm:text-center">
            {{ t('auth.resetPassword.successMessage') }}
          </div>

          <div class="pt-2">
            <NuxtLink
              :to="localePath('/auth/login')"
              class="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm bg-primary text-white hover:bg-primary/95 transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <span>{{ t('auth.resetPassword.goToLogin') }}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </NuxtLink>
          </div>
        </div>

        <!-- 3. Password Reset Form State -->
        <div v-else>
          <!-- Card Header -->
          <div class="text-center mb-8">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-800 text-[10px] font-bold mb-3 shadow-xs">
              <span class="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
              <span>{{ t('auth.badge') }}</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-black text-primary tracking-tight">
              {{ t('auth.resetPassword.title') }}
            </h1>
            <p class="text-sm text-slate-500 mt-2 font-medium max-w-xs mx-auto">
              {{ t('auth.resetPassword.subtitle') }}
            </p>
          </div>

          <!-- API Error Banner -->
          <AlertBanner v-if="resetPasswordError" :message="resetPasswordError" class="mb-6" />

          <!-- Form -->
          <form @submit.prevent="handleSubmit" novalidate class="space-y-4">
            <!-- New Password Field -->
            <BaseInput
              id="reset-password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              :label="t('auth.resetPassword.newPasswordLabel')"
              :placeholder="t('auth.resetPassword.newPasswordPlaceholder')"
              :disabled="isResetPasswordLoading"
              :required="true"
              :error="passwordError"
              :touched="touched.password"
              @blur="touched.password = true"
            >
              <template #icon>
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </template>
              <template #action>
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="text-slate-400 hover:text-slate-600 transition-colors focus:outline-none p-1 cursor-pointer"
                  tabindex="-1"
                >
                  <svg v-if="!showPassword" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a8.962 8.962 0 012.122-.163c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m-6.27-5.411a3 3 0 104.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                </button>
              </template>
            </BaseInput>

            <!-- Password Requirements Checklist -->
            <PasswordRequirements
              :criteria="passwordCriteria"
              :req-title="t('auth.reqTitle')"
              :req-length="t('auth.reqLength')"
              :req-upper="t('auth.reqUpper')"
              :req-lower="t('auth.reqLower')"
              :req-special="t('auth.reqSpecial')"
            />

            <!-- Confirm Password Field -->
            <BaseInput
              id="reset-confirm-password"
              v-model="form.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              autocomplete="new-password"
              :label="t('auth.resetPassword.confirmPasswordLabel')"
              :placeholder="t('auth.resetPassword.confirmPasswordPlaceholder')"
              :disabled="isResetPasswordLoading"
              :required="true"
              :error="confirmPasswordError"
              :touched="touched.confirmPassword"
              @blur="touched.confirmPassword = true"
            >
              <template #icon>
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </template>
              <template #action>
                <button
                  type="button"
                  @click="showConfirmPassword = !showConfirmPassword"
                  class="text-slate-400 hover:text-slate-600 transition-colors focus:outline-none p-1 cursor-pointer"
                  tabindex="-1"
                >
                  <svg v-if="!showConfirmPassword" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a8.962 8.962 0 012.122-.163c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m-6.27-5.411a3 3 0 104.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                </button>
              </template>
            </BaseInput>

            <!-- Submit Button -->
            <div class="pt-2">
              <BaseButton
                type="submit"
                variant="secondary"
                :loading="isResetPasswordLoading"
                :disabled="isResetPasswordLoading || isInvalid"
              >
                <span>{{ isResetPasswordLoading ? t('auth.resetPassword.submittingButton') : t('auth.resetPassword.submitButton') }}</span>
                <svg v-if="!isResetPasswordLoading" class="w-5 h-5 text-white/90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRoute } from 'vue-router'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AlertBanner from '~/components/ui/AlertBanner.vue'
import PasswordRequirements from '~/components/ui/PasswordRequirements.vue'
import { useI18n } from '~/composables/useI18n'
import { useAuth } from '~/composables/useAuth'
import { useAuthValidation } from '~/composables/useAuthValidation'

definePageMeta({
  middleware: 'guest',
  layout: 'guest',
  alias: ['/auth/reset-password']
})

const route = useRoute()
const localePath = useLocalePath()
const { t } = useI18n()
const {
  evaluatePasswordCriteria,
  validateRegisterPassword,
  validateConfirmPassword
} = useAuthValidation()

const {
  resetPassword,
  isResetPasswordLoading,
  resetPasswordError,
  isResetTokenInvalid,
  clearPasswordResetState
} = useAuth()

useHead({
  title: 'Reset Password - AMTRANS',
  meta: [
    { name: 'description', content: 'Set a new password for your AMTRANS account.' }
  ]
})

// Read reset token from URL (?token=...)
const token = computed(() => (route.query.token as string)?.trim() || '')
const hasToken = computed(() => Boolean(token.value))

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isResetSuccessfully = ref(false)

const form = reactive({
  password: '',
  confirmPassword: ''
})

const touched = reactive({
  password: false,
  confirmPassword: false
})

const passwordCriteria = computed(() => evaluatePasswordCriteria(form.password))
const passwordError = computed(() => validateRegisterPassword(form.password, t))
const confirmPasswordError = computed(() => validateConfirmPassword(form.password, form.confirmPassword, t))

const isInvalid = computed(() => {
  if (!form.password || !form.confirmPassword) return true
  return Boolean(passwordError.value || confirmPasswordError.value)
})

const handleSubmit = async () => {
  touched.password = true
  touched.confirmPassword = true

  if (!hasToken.value || isInvalid.value) return

  clearPasswordResetState()
  const success = await resetPassword({
    token: token.value,
    newPassword: form.password
  })

  if (success) {
    isResetSuccessfully.value = true
  }
}
</script>
