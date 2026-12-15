import type { Country } from '~/types/office'

/**
 * A single departure date belonging to a flight.
 * `date` is normalized to `YYYY-MM-DD` by `flights.service.ts`.
 */
export interface FlightSchedule {
  id: string
  flightId: string
  date: string
  createdAt?: string
  updatedAt?: string
}

/**
 * Normalized flight shape used across the Flights section.
 *
 * The API returns the related countries as embedded objects. `flights.service.ts`
 * normalizes both embedded objects and plain ids into this shape.
 */
export interface Flight {
  id: string
  fromCountryId: string | null
  fromCountry?: Country | null
  fromCity: string | null
  toCountryId: string | null
  toCountry?: Country | null
  toCity: string | null
  schedules: FlightSchedule[]
  createdAt?: string
  updatedAt?: string
}

/** Raw schedule record returned by the API (before normalization). */
export interface FlightScheduleApiRecord {
  id?: string | number
  flightId?: string | null
  date?: string | null
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}

/** Raw record returned by GET /flights (before normalization). */
export interface FlightApiRecord {
  id?: string | number
  fromCountryId?: string | null
  fromCountry?: Country | string | null
  fromCity?: string | null
  toCountryId?: string | null
  toCountry?: Country | string | null
  toCity?: string | null
  schedules?: FlightScheduleApiRecord[]
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}

/** Payload accepted by POST /flights and PATCH /flights/:id. */
export interface CreateFlightPayload {
  fromCountryId: string
  fromCity: string | null
  toCountryId: string
  toCity: string | null
}

export type UpdateFlightPayload = Partial<CreateFlightPayload>

/** Payload accepted by POST /flights/:id/schedules and PATCH .../schedules/:scheduleId. */
export interface CreateFlightSchedulePayload {
  date: string
}

export type UpdateFlightSchedulePayload = CreateFlightSchedulePayload

export interface DeleteFlightResponse {
  message?: string
  id?: string
}

export interface DeleteFlightScheduleResponse {
  message?: string
  id?: string
}
