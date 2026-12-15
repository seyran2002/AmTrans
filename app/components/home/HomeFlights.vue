<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { flightService } from '~/services/flights.service'
import type { Flight, FlightSchedule } from '~/types/flight'
import { useI18n } from '~/composables/useI18n'
import { formatDate } from '~/utils/formatDate'
import { getTodayDateOnly, getFlightCountryLabel, getFlightCityLabel } from '~/utils/flight'
import BaseButton from '~/components/ui/BaseButton.vue'

interface UpcomingDeparture {
  flight: Flight
  schedule: FlightSchedule
}

const { t, currentLanguage } = useI18n()
const localePath = useLocalePath()

const flights = ref<Flight[]>([])
const isLoading = ref<boolean>(true)
const errorMessage = ref<string | null>(null)

const loadFlights = async () => {
  isLoading.value = true
  errorMessage.value = null

  try {
    flights.value = await flightService.getAll()
  } catch (err: unknown) {
    const e = err as { message?: string }
    errorMessage.value = e?.message || t('home.flights.errorDesc')
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadFlights()
})

const upcomingDepartures = computed<UpcomingDeparture[]>(() => {
  const today = getTodayDateOnly()

  return flights.value
    .flatMap((flight) =>
      (flight.schedules || [])
        .filter((schedule) => schedule.date >= today)
        .map((schedule) => ({ flight, schedule }))
    )
    .sort((a, b) => {
      const byDate = a.schedule.date.localeCompare(b.schedule.date)
      if (byDate !== 0) return byDate
      return a.flight.id.localeCompare(b.flight.id)
    })
})

const formatDepartureDate = (date: string): string => {
  return formatDate(date, currentLanguage.value)
}

const getRouteEndLabel = (
  countryId: string | null | undefined,
  country: Flight['fromCountry'],
  city: string | null | undefined
): string => {
  const countryLabel = getFlightCountryLabel(countryId, country, [], currentLanguage.value, '—')
  const cityLabel = getFlightCityLabel(city, '')

  return cityLabel ? `${countryLabel}, ${cityLabel}` : countryLabel
}

const getFromLabel = (flight: Flight): string => {
  return getRouteEndLabel(flight.fromCountryId, flight.fromCountry, flight.fromCity)
}

const getToLabel = (flight: Flight): string => {
  return getRouteEndLabel(flight.toCountryId, flight.toCountry, flight.toCity)
}
</script>

<template>
  <section
    id="upcoming-flights"
    class="w-full bg-white py-12 sm:py-28 relative overflow-hidden scroll-mt-20 border-t border-slate-200/60"
    aria-labelledby="flights-heading"
  >
    <div class="absolute -top-24 left-1/3 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
    <div class="absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none" />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div class="text-center mb-12 sm:mb-16 max-w-3xl mx-auto">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-600/30 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800 mb-4 shadow-xs">
          <span class="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
          {{ t('home.flights.badge') }}
        </div>
        <h2
          id="flights-heading"
          class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight"
        >
          {{ t('home.flights.title') }}
          <span class="bg-gradient-to-r from-secondary via-amber-500 to-amber-600 bg-clip-text text-transparent">
            {{ t('home.flights.titleHighlight') }}
          </span>
        </h2>
        <p class="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed">
          {{ t('home.flights.subtitle') }}
        </p>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6" aria-busy="true">
        <div
          v-for="n in 6"
          :key="n"
          class="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs animate-pulse"
        >
          <div class="flex items-center justify-between gap-4 mb-5">
            <div class="h-4 w-24 bg-slate-200 rounded-md" />
            <div class="h-7 w-28 bg-slate-200 rounded-full" />
          </div>
          <div class="flex items-center gap-3">
            <div class="flex-1 space-y-2">
              <div class="h-4 w-32 bg-slate-200 rounded" />
              <div class="h-3 w-20 bg-slate-200 rounded" />
            </div>
            <div class="w-9 h-9 rounded-full bg-slate-200 shrink-0" />
            <div class="flex-1 space-y-2">
              <div class="h-4 w-32 bg-slate-200 rounded ml-auto" />
              <div class="h-3 w-20 bg-slate-200 rounded ml-auto" />
            </div>
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div
        v-else-if="errorMessage"
        class="max-w-xl mx-auto rounded-3xl bg-red-50/70 border border-red-200/80 p-8 text-center shadow-sm"
      >
        <div class="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-2">
          {{ t('home.flights.errorTitle') }}
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
          {{ errorMessage }}
        </p>
        <BaseButton variant="secondary" size="sm" :block="false" class="mx-auto" @click="loadFlights">
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {{ t('home.flights.retry') }}
        </BaseButton>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="upcomingDepartures.length === 0"
        class="max-w-xl mx-auto rounded-3xl bg-slate-50 border border-slate-200/80 p-8 sm:p-12 text-center shadow-xs"
      >
        <div class="w-16 h-16 mx-auto mb-4 rounded-3xl bg-white text-slate-500 flex items-center justify-center border border-slate-200/80 shadow-xs">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 7V3m8 4V3m-9 8h10m-11 9h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v11a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-2">
          {{ t('home.flights.emptyTitle') }}
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
          {{ t('home.flights.emptyDesc') }}
        </p>
        <NuxtLink :to="localePath('/contact-us')" class="inline-flex items-center min-h-[44px]">
          <BaseButton variant="primary" size="sm" :block="false">
            {{ t('home.flights.contactSupport') }}
          </BaseButton>
        </NuxtLink>
      </div>

      <!-- Flights List -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
        <article
          v-for="item in upcomingDepartures"
          :key="`${item.flight.id}-${item.schedule.id}`"
          class="group rounded-3xl bg-slate-50/70 border border-slate-200/80 p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-primary/25 hover:bg-white transition-all duration-300"
        >
          <div class="flex items-start justify-between gap-4 mb-5">
            <div class="min-w-0">
              <p class="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 mb-1">
                {{ t('home.flights.departureLabel') }}
              </p>
              <p class="text-sm sm:text-base font-extrabold text-slate-900">
                {{ formatDepartureDate(item.schedule.date) }}
              </p>
            </div>
            <span class="inline-flex items-center gap-1.5 shrink-0 px-3 py-1 rounded-full bg-primary/5 border border-primary/15 text-[11px] font-bold text-primary">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              {{ t('home.flights.flightLabel') }}
            </span>
          </div>

          <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div class="min-w-0">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                {{ t('home.flights.from') }}
              </p>
              <p class="text-sm font-semibold text-slate-800 leading-snug break-words">
                {{ getFromLabel(item.flight) }}
              </p>
            </div>

            <div class="flex items-center justify-center w-9 h-9 rounded-full bg-secondary/15 text-amber-700 shrink-0" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>

            <div class="min-w-0 text-right">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                {{ t('home.flights.to') }}
              </p>
              <p class="text-sm font-semibold text-slate-800 leading-snug break-words">
                {{ getToLabel(item.flight) }}
              </p>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
