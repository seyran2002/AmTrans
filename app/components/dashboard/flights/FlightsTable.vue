<template>
  <div class="overflow-x-auto -mx-4 sm:mx-0">
    <table class="w-full text-left border-collapse min-w-[860px]">
      <thead>
        <tr class="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
          <th class="py-3.5 sm:py-4 px-4 sm:px-5 rounded-l-2xl">
            {{ t('flights.fromCountry') }}
          </th>
          <th class="py-3.5 sm:py-4 px-4 sm:px-5">
            {{ t('flights.fromCity') }}
          </th>
          <th class="py-3.5 sm:py-4 px-4 sm:px-5">
            {{ t('flights.toCountry') }}
          </th>
          <th class="py-3.5 sm:py-4 px-4 sm:px-5">
            {{ t('flights.toCity') }}
          </th>
          <th class="py-3.5 sm:py-4 px-4 sm:px-5">
            {{ t('flights.schedules') }}
          </th>
          <th
            v-if="canManage"
            class="py-3.5 sm:py-4 px-4 sm:px-5 text-right rounded-r-2xl"
          >
            {{ t('flights.actions') }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 text-sm font-medium text-slate-700">
        <tr
          v-for="flight in flights"
          :key="flight.id"
          class="hover:bg-slate-50/80 transition-colors group align-top"
        >
          <!-- Origin country -->
          <td class="py-4 px-4 sm:px-5">
            <div class="flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-sm overflow-hidden">
                <img
                  v-if="flightFlagUrl(flight, 'from')"
                  :src="flightFlagUrl(flight, 'from') || ''"
                  alt=""
                  class="w-full h-full object-cover"
                >
                <template v-else>{{ flightFlag(flight, 'from') || '✈️' }}</template>
              </span>
              <span class="font-bold text-slate-900">
                {{ flightCountryLabel(flight, 'from') }}
              </span>
            </div>
          </td>

          <!-- Origin city -->
          <td class="py-4 px-4 sm:px-5">
            <span
              :class="flight.fromCity ? 'text-slate-800 font-semibold' : 'text-slate-400 italic'"
            >
              {{ cityLabel(flight.fromCity) }}
            </span>
          </td>

          <!-- Destination country -->
          <td class="py-4 px-4 sm:px-5">
            <div class="flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0 text-sm overflow-hidden">
                <img
                  v-if="flightFlagUrl(flight, 'to')"
                  :src="flightFlagUrl(flight, 'to') || ''"
                  alt=""
                  class="w-full h-full object-cover"
                >
                <template v-else>{{ flightFlag(flight, 'to') || '🛬' }}</template>
              </span>
              <span class="font-bold text-slate-900">
                {{ flightCountryLabel(flight, 'to') }}
              </span>
            </div>
          </td>

          <!-- Destination city -->
          <td class="py-4 px-4 sm:px-5">
            <span
              :class="flight.toCity ? 'text-slate-800 font-semibold' : 'text-slate-400 italic'"
            >
              {{ cityLabel(flight.toCity) }}
            </span>
          </td>

          <!-- Scheduled dates count -->
          <td class="py-4 px-4 sm:px-5">
            <span
              v-if="flight.schedules.length"
              class="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 border border-primary/20 px-2.5 py-1 text-xs font-bold text-primary whitespace-nowrap"
            >
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {{ flight.schedules.length }}
            </span>
            <span v-else class="text-slate-400 italic text-xs">
              {{ t('flights.noSchedules') }}
            </span>
          </td>

          <!-- Actions -->
          <td v-if="canManage" class="py-4 px-4 sm:px-5 text-right">
            <div class="flex items-center justify-end gap-2">
              <button
                type="button"
                class="p-2 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-xl transition-all cursor-pointer"
                :title="t('flights.manageSchedules')"
                :aria-label="t('flights.manageSchedules')"
                @click="$emit('schedules', flight)"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </button>

              <button
                type="button"
                class="p-2 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-xl transition-all cursor-pointer"
                :title="t('flights.edit')"
                :aria-label="t('flights.edit')"
                @click="$emit('edit', flight)"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>

              <button
                type="button"
                class="p-2 text-slate-500 hover:text-tertiary hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                :title="t('flights.delete')"
                :aria-label="t('flights.delete')"
                @click="$emit('delete', flight)"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '~/composables/useI18n'
import { getCountryFlag, isFlagImageUrl } from '~/composables/useOfficeHelpers'
import {
  getFlightCityLabel,
  getFlightCountryLabel,
  resolveFlightCountry
} from '~/utils/flight'
import type { Country } from '~/types/office'
import type { Flight } from '~/types/flight'

type FlightSide = 'from' | 'to'

const props = withDefaults(
  defineProps<{
    flights: Flight[]
    countries: Country[]
    canManage?: boolean
  }>(),
  { canManage: false }
)

defineEmits<{
  (e: 'edit', flight: Flight): void
  (e: 'delete', flight: Flight): void
  (e: 'schedules', flight: Flight): void
}>()

const { t, currentLanguage } = useI18n()

const countryOf = (flight: Flight, side: FlightSide): Country | null => {
  return resolveFlightCountry(
    side === 'from' ? flight.fromCountryId : flight.toCountryId,
    side === 'from' ? flight.fromCountry : flight.toCountry,
    props.countries
  )
}

const flagOf = (flight: Flight, side: FlightSide): string | null => {
  return getCountryFlag(countryOf(flight, side))
}

const flightFlagUrl = (flight: Flight, side: FlightSide): string | null => {
  const flag = flagOf(flight, side)
  return isFlagImageUrl(flag) ? flag : null
}

const flightFlag = (flight: Flight, side: FlightSide): string | null => {
  const flag = flagOf(flight, side)
  return flag && !isFlagImageUrl(flag) ? flag : null
}

const flightCountryLabel = (flight: Flight, side: FlightSide): string => {
  return getFlightCountryLabel(
    side === 'from' ? flight.fromCountryId : flight.toCountryId,
    side === 'from' ? flight.fromCountry : flight.toCountry,
    props.countries,
    currentLanguage.value
  )
}

const cityLabel = (city: string | null): string => {
  return getFlightCityLabel(city, t('flights.allCities'))
}
</script>
