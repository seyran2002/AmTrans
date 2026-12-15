import { computed, reactive, ref, type Ref } from 'vue'
import { flightService } from '~/services/flights.service'
import type { Country } from '~/types/office'
import type {
  Flight,
  CreateFlightPayload,
  UpdateFlightPayload,
  CreateFlightSchedulePayload,
  UpdateFlightSchedulePayload
} from '~/types/flight'
import { getFlightCityLabel, resolveFlightCountry } from '~/utils/flight'

export interface FlightFilters {
  search: string
  fromCountryId: string
  toCountryId: string
}

interface ApiErrorResponse {
  data?: { message?: string | string[] }
  response?: { _data?: { message?: string | string[] } }
  message?: string
}

const extractErrorMessage = (err: unknown, fallback: string): string => {
  const e = err as ApiErrorResponse
  const serverMsg = e?.data?.message || e?.response?._data?.message || e?.message

  if (Array.isArray(serverMsg)) return serverMsg.join(', ')
  if (typeof serverMsg === 'string' && serverMsg.trim()) return serverMsg
  return fallback
}

/**
 * useFlights — state, filtering and schedule actions for the Flights section.
 *
 * All flight/schedule API access goes through `flightService`; components never
 * call endpoints directly. `countries` is only used to resolve localized country
 * labels and to build filter options.
 */
export function useFlights(countries: Ref<Country[]>) {
  const flights = ref<Flight[]>([])
  const isLoading = ref(false)
  const isSubmitting = ref(false)
  const isDeleting = ref(false)

  const isSchedulesLoading = ref(false)
  const isScheduleSubmitting = ref(false)
  const isScheduleDeleting = ref(false)

  const error = ref<string | null>(null)
  const actionError = ref<string | null>(null)
  const scheduleError = ref<string | null>(null)

  const filters = reactive<FlightFilters>({
    search: '',
    fromCountryId: '',
    toCountryId: ''
  })

  const filteredFlights = computed<Flight[]>(() => {
    const query = filters.search.trim().toLowerCase()

    return flights.value.filter(flight => {
      if (filters.fromCountryId && flight.fromCountryId !== filters.fromCountryId) {
        return false
      }

      if (filters.toCountryId && flight.toCountryId !== filters.toCountryId) {
        return false
      }

      if (!query) return true

      const fromCountry = resolveFlightCountry(
        flight.fromCountryId,
        flight.fromCountry,
        countries.value
      )
      const toCountry = resolveFlightCountry(
        flight.toCountryId,
        flight.toCountry,
        countries.value
      )

      const haystack = [
        fromCountry?.hyName,
        fromCountry?.ruName,
        fromCountry?.enName,
        toCountry?.hyName,
        toCountry?.ruName,
        toCountry?.enName,
        flight.fromCity || '',
        flight.toCity || ''
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(query)
    })
  })

  const hasActiveFilters = computed(
    () => Boolean(filters.search.trim() || filters.fromCountryId || filters.toCountryId)
  )

  const resetFilters = () => {
    filters.search = ''
    filters.fromCountryId = ''
    filters.toCountryId = ''
  }

  /** Keeps the list entry in sync with a flight returned by the API. */
  const syncFlight = (flight: Flight) => {
    const index = flights.value.findIndex(item => item.id === flight.id)

    if (index !== -1) {
      flights.value[index] = flight
    } else {
      flights.value = [flight, ...flights.value]
    }
  }

  const fetchFlights = async (): Promise<Flight[]> => {
    isLoading.value = true
    error.value = null

    try {
      flights.value = await flightService.getAll()
      return flights.value
    } catch (err: unknown) {
      error.value = extractErrorMessage(err, 'Failed to load flights.')
      flights.value = []
      return []
    } finally {
      isLoading.value = false
    }
  }

  const createFlight = async (payload: CreateFlightPayload): Promise<Flight | null> => {
    if (isSubmitting.value) return null

    isSubmitting.value = true
    actionError.value = null

    try {
      const created = await flightService.create(payload)

      if (created.id) {
        flights.value = [created, ...flights.value]
      } else {
        await fetchFlights()
      }

      return created
    } catch (err: unknown) {
      actionError.value = extractErrorMessage(err, 'Failed to save flight.')
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const updateFlight = async (
    id: string,
    payload: UpdateFlightPayload
  ): Promise<Flight | null> => {
    if (isSubmitting.value) return null

    isSubmitting.value = true
    actionError.value = null

    try {
      const updated = await flightService.update(id, payload)

      if (updated.id) {
        syncFlight(updated)
      } else {
        await fetchFlights()
      }

      return updated
    } catch (err: unknown) {
      actionError.value = extractErrorMessage(err, 'Failed to save flight.')
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const deleteFlight = async (id: string): Promise<boolean> => {
    if (isDeleting.value) return false

    isDeleting.value = true
    actionError.value = null

    try {
      await flightService.remove(id)
      flights.value = flights.value.filter(flight => flight.id !== id)
      return true
    } catch (err: unknown) {
      actionError.value = extractErrorMessage(err, 'Failed to delete flight.')
      return false
    } finally {
      isDeleting.value = false
    }
  }

  /** Re-fetches a single flight so its schedules reflect the server state. */
  const refreshFlight = async (flightId: string): Promise<Flight | null> => {
    const flight = await flightService.getById(flightId)

    if (!flight.id) return null

    syncFlight(flight)
    return flight
  }

  const loadSchedules = async (flightId: string): Promise<Flight | null> => {
    isSchedulesLoading.value = true
    scheduleError.value = null

    try {
      return await refreshFlight(flightId)
    } catch (err: unknown) {
      scheduleError.value = extractErrorMessage(err, 'Failed to load schedules.')
      return null
    } finally {
      isSchedulesLoading.value = false
    }
  }

  const createSchedule = async (
    flightId: string,
    payload: CreateFlightSchedulePayload
  ): Promise<Flight | null> => {
    if (isScheduleSubmitting.value) return null

    isScheduleSubmitting.value = true
    scheduleError.value = null

    try {
      await flightService.createSchedule(flightId, payload)
      return await refreshFlight(flightId)
    } catch (err: unknown) {
      scheduleError.value = extractErrorMessage(err, 'Failed to save schedule.')
      return null
    } finally {
      isScheduleSubmitting.value = false
    }
  }

  const updateSchedule = async (
    flightId: string,
    scheduleId: string,
    payload: UpdateFlightSchedulePayload
  ): Promise<Flight | null> => {
    if (isScheduleSubmitting.value) return null

    isScheduleSubmitting.value = true
    scheduleError.value = null

    try {
      await flightService.updateSchedule(flightId, scheduleId, payload)
      return await refreshFlight(flightId)
    } catch (err: unknown) {
      scheduleError.value = extractErrorMessage(err, 'Failed to save schedule.')
      return null
    } finally {
      isScheduleSubmitting.value = false
    }
  }

  const deleteSchedule = async (
    flightId: string,
    scheduleId: string
  ): Promise<Flight | null> => {
    if (isScheduleDeleting.value) return null

    isScheduleDeleting.value = true
    scheduleError.value = null

    try {
      await flightService.removeSchedule(flightId, scheduleId)
      return await refreshFlight(flightId)
    } catch (err: unknown) {
      scheduleError.value = extractErrorMessage(err, 'Failed to delete schedule.')
      return null
    } finally {
      isScheduleDeleting.value = false
    }
  }

  const clearActionError = () => {
    actionError.value = null
  }

  const clearScheduleError = () => {
    scheduleError.value = null
  }

  return {
    flights,
    filteredFlights,
    isLoading,
    isSubmitting,
    isDeleting,
    isSchedulesLoading,
    isScheduleSubmitting,
    isScheduleDeleting,
    error,
    actionError,
    scheduleError,
    filters,
    hasActiveFilters,
    fetchFlights,
    createFlight,
    updateFlight,
    deleteFlight,
    loadSchedules,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    resetFilters,
    clearActionError,
    clearScheduleError,
    formatCity: getFlightCityLabel
  }
}
