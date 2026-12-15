import { useApi } from '~/composables/useApi'
import type { Country } from '~/types/office'
import type {
  Flight,
  FlightSchedule,
  CreateFlightPayload,
  UpdateFlightPayload,
  CreateFlightSchedulePayload,
  UpdateFlightSchedulePayload,
  DeleteFlightResponse,
  DeleteFlightScheduleResponse
} from '~/types/flight'
import { sortFlightSchedules, toDateOnly } from '~/utils/flight'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const toNullableString = (value: unknown): string | null => {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

const toCountry = (value: unknown): Country | null => {
  if (!isRecord(value) || typeof value.id !== 'string') return null
  return value as unknown as Country
}

const toCountryId = (idValue: unknown, relation: unknown): string | null => {
  if (typeof idValue === 'string' && idValue.trim()) return idValue
  if (isRecord(idValue) && typeof idValue.id === 'string') return idValue.id
  if (typeof relation === 'string' && relation.trim()) return relation
  if (isRecord(relation) && typeof relation.id === 'string') return relation.id
  return null
}

/**
 * Normalizes a schedule record. The API stores the date as an ISO datetime;
 * it is converted to `YYYY-MM-DD` so the UI can use it in date inputs.
 */
const normalizeSchedule = (value: unknown): FlightSchedule | null => {
  const record = isRecord(value) ? value : {}
  const id = String(record.id ?? '')
  const date = toDateOnly(typeof record.date === 'string' ? record.date : null)

  if (!id || !date) return null

  return {
    id,
    flightId: String(record.flightId ?? ''),
    date,
    createdAt: typeof record.createdAt === 'string' ? record.createdAt : undefined,
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : undefined
  }
}

const normalizeSchedules = (value: unknown): FlightSchedule[] => {
  if (!Array.isArray(value)) return []

  return sortFlightSchedules(
    value
      .map(normalizeSchedule)
      .filter((schedule): schedule is FlightSchedule => schedule !== null)
  )
}

const normalizeFlight = (value: unknown): Flight => {
  const record = isRecord(value) ? value : {}

  return {
    id: String(record.id ?? ''),
    fromCountryId: toCountryId(record.fromCountryId, record.fromCountry),
    fromCountry: toCountry(record.fromCountry),
    fromCity: toNullableString(record.fromCity),
    toCountryId: toCountryId(record.toCountryId, record.toCountry),
    toCountry: toCountry(record.toCountry),
    toCity: toNullableString(record.toCity),
    schedules: normalizeSchedules(record.schedules),
    createdAt: typeof record.createdAt === 'string' ? record.createdAt : undefined,
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : undefined
  }
}

/** Supports plain arrays and common `{ data: [...] }` / `{ flights: [...] }` wrappers. */
const extractList = (response: unknown): unknown[] => {
  if (Array.isArray(response)) return response
  if (!isRecord(response)) return []

  if (Array.isArray(response.data)) return response.data
  if (Array.isArray(response.flights)) return response.flights

  if (isRecord(response.data)) {
    if (Array.isArray(response.data.data)) return response.data.data
    if (Array.isArray(response.data.flights)) return response.data.flights
  }

  return []
}

/** Supports plain objects and `{ data: {...} }` / `{ flight: {...} }` wrappers. */
const extractEntity = (response: unknown): unknown => {
  if (!isRecord(response)) return response
  if (isRecord(response.data)) return response.data
  if (isRecord(response.flight)) return response.flight
  return response
}

const buildPayload = (payload: CreateFlightPayload | UpdateFlightPayload): Record<string, unknown> => {
  const body: Record<string, unknown> = {}

  if (payload.fromCountryId !== undefined) body.fromCountryId = payload.fromCountryId
  if (payload.fromCity !== undefined) body.fromCity = toNullableString(payload.fromCity)
  if (payload.toCountryId !== undefined) body.toCountryId = payload.toCountryId
  if (payload.toCity !== undefined) body.toCity = toNullableString(payload.toCity)

  return body
}

const schedulePayload = (
  payload: CreateFlightSchedulePayload | UpdateFlightSchedulePayload
): Record<string, unknown> => ({
  date: toDateOnly(payload.date)
})

/**
 * Flight Service
 * Dedicated service for managing flights and their schedules via /flights endpoints.
 */
export const flightService = {
  /** GET /flights */
  async getAll(): Promise<Flight[]> {
    const { apiFetch } = useApi()
    const response = await apiFetch<unknown>('/flights', { method: 'GET' })

    return extractList(response).map(normalizeFlight)
  },

  /** GET /flights/by-offices?fromOfficeId=...&toOfficeId=... */
  async getByOffices(fromOfficeId: string, toOfficeId: string): Promise<Flight | null> {
    const { apiFetch } = useApi()
    const response = await apiFetch<unknown>('/flights/by-offices', {
      method: 'GET',
      query: { fromOfficeId, toOfficeId }
    })

    const entity = extractEntity(response)
    if (!isRecord(entity) || typeof entity.id !== 'string' || !entity.id) {
      return null
    }

    return normalizeFlight(entity)
  },

  /** GET /flights/:id */
  async getById(id: string): Promise<Flight> {
    const { apiFetch } = useApi()
    const response = await apiFetch<unknown>(`/flights/${encodeURIComponent(id)}`, {
      method: 'GET'
    })

    return normalizeFlight(extractEntity(response))
  },

  /** POST /flights */
  async create(payload: CreateFlightPayload): Promise<Flight> {
    const { apiFetch } = useApi()
    const response = await apiFetch<unknown>('/flights', {
      method: 'POST',
      body: buildPayload(payload)
    })

    return normalizeFlight(extractEntity(response))
  },

  /** PATCH /flights/:id */
  async update(id: string, payload: UpdateFlightPayload): Promise<Flight> {
    const { apiFetch } = useApi()
    const response = await apiFetch<unknown>(`/flights/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: buildPayload(payload)
    })

    return normalizeFlight(extractEntity(response))
  },

  /** DELETE /flights/:id */
  async remove(id: string): Promise<DeleteFlightResponse> {
    const { apiFetch } = useApi()

    return await apiFetch<DeleteFlightResponse>(`/flights/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    })
  },

  /** POST /flights/:id/schedules */
  async createSchedule(
    flightId: string,
    payload: CreateFlightSchedulePayload
  ): Promise<FlightSchedule | null> {
    const { apiFetch } = useApi()
    const response = await apiFetch<unknown>(
      `/flights/${encodeURIComponent(flightId)}/schedules`,
      {
        method: 'POST',
        body: schedulePayload(payload)
      }
    )

    return normalizeSchedule(extractEntity(response))
  },

  /** PATCH /flights/:id/schedules/:scheduleId */
  async updateSchedule(
    flightId: string,
    scheduleId: string,
    payload: UpdateFlightSchedulePayload
  ): Promise<FlightSchedule | null> {
    const { apiFetch } = useApi()
    const response = await apiFetch<unknown>(
      `/flights/${encodeURIComponent(flightId)}/schedules/${encodeURIComponent(scheduleId)}`,
      {
        method: 'PATCH',
        body: schedulePayload(payload)
      }
    )

    return normalizeSchedule(extractEntity(response))
  },

  /** DELETE /flights/:id/schedules/:scheduleId */
  async removeSchedule(
    flightId: string,
    scheduleId: string
  ): Promise<DeleteFlightScheduleResponse> {
    const { apiFetch } = useApi()

    return await apiFetch<DeleteFlightScheduleResponse>(
      `/flights/${encodeURIComponent(flightId)}/schedules/${encodeURIComponent(scheduleId)}`,
      { method: 'DELETE' }
    )
  }
}
