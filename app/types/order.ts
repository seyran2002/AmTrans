import type { Receiver } from "./receiver"
import type { Driver } from "./driver"
import type { FlightSchedule } from "./flight"

export type OrderCurrency = 'USD' | 'EUR' | 'AED' | 'RUB' | 'AMD'

export type OrderStatus =
  | 'UNDER_REVIEW'
  | 'PENDING_ESTIMATE'
  | 'REGISTERED'
  | 'CANCELLED'
  | 'REJECTED'
  | 'ORIGIN_OFFICE'
  | 'MOSCOW_OFFICE'
  | 'AIRPORT'
  | 'IN_TRANSIT'
  | 'YEREVAN_OFFICE'
  | 'ARRIVED'
  | 'READY'
  | 'DELIVERED'

export type FilterStatus = OrderStatus | 'ALL'

export const ORDER_STATUSES: OrderStatus[] = [
  'UNDER_REVIEW',
  'PENDING_ESTIMATE',
  'REGISTERED',
  'CANCELLED',
  'REJECTED',
  'ORIGIN_OFFICE',
  'MOSCOW_OFFICE',
  'AIRPORT',
  'IN_TRANSIT',
  'YEREVAN_OFFICE',
  'ARRIVED',
  'READY',
  'DELIVERED'
]

export interface OrderOffice {
  id: string
  city: string
  province: string
  fullAddress: string
  phone: string
  postalCode?: string
  country?: {
    id: string
    enName: string
    hyName: string
    ruName: string
  }
}

export interface OrderUser {
  id: string
  email: string
  firstName?: string
  lastName?: string
  phoneNumber?: string
  code?: string
  companyName?: string
  taxpayerId?: string
  documentNumber?: string
  hyDocumentType?: string
  enDocumentType?: string
  ruDocumentType?: string
  isIndividual?: boolean
  role?: string
  address?: string
  receivers?: Receiver[]
}

export interface Order {
  id: string
  fromOfficeId?: string
  toOfficeId?: string
  userId?: string | null
  receiverId?: string | null
  driverId?: string | null
  driver?: Driver | null
  status: OrderStatus
  price?: number | string
  totalPrice?: number | string | null
  totalPaid?: number | string | null
  remainingBalance?: number | string | null
  additionalCharge?: number | string | null
  additionalChargeCurrency?: 'AMD' | 'RUB' | null
  additionalChargeAMD?: number | string | null
  tariffRateAtBooking?: number | null
  rate?: number | null
  payments?: Payment[]
  paymentSummary?: PaymentSummary | null
  billableWeight?: number | null
  estimatedPrice?: number | null
  estimatedById?: string | null
  estimatedAt?: string | null
  estimatedBy?: {
    id: string
    firstName?: string | null
    lastName?: string | null
    email?: string | null
  } | null
  productPrice: number
  currency: OrderCurrency
  marketName?: string
  productDescription?: string | null
  invoiceUrl?: string | null
  qrCode?: string | null
  comment?: string | null
  isNew?: boolean
  createdAt: string
  updatedAt?: string
  fromOffice?: OrderOffice
  toOffice?: OrderOffice
  receiver?: Receiver | null
  user?: OrderUser
  flightScheduleId?: string | null
  flightSchedule?: FlightSchedule | null
  trackingNumber?: string
  packages?: OrderPackageItem[]
  products?: OrderProductItem[]

  // Guest Owner details
  guestFirstName?: string | null
  guestLastName?: string | null
  guestPhoneNumber?: string | null
  guestEmail?: string | null
  guestHyDocumentType?: string | null
  guestEnDocumentType?: string | null
  guestRuDocumentType?: string | null
  guestDocumentNumber?: string | null
  guestIsIndividual?: boolean | null
  guestCompanyName?: string | null
  guestTaxpayerId?: string | null

  // Guest Receiver details
  guestReceiverFirstName?: string | null
  guestReceiverLastName?: string | null
  guestReceiverPhoneNumber?: string | null
}

/** Individual product item within an order */
export interface OrderProductItem {
  id?: string
  name: string
  weight: number
  price?: number | null
  tnVedCode?: string | null
  sortOrder?: number
}

/** Individual package dimensions within an order */
export interface OrderPackageItem {
  id?: string
  weight: number
  length: number
  width: number
  height: number
  sortOrder?: number
}

/** Payload submitted to POST /orders/:id/estimate */
export interface SubmitEstimatePayload {
  estimatedPrice: number
  price?: number
}

/** Payload submitted to POST /orders as multipart/form-data */
export interface CreateOrderPayload {
  fromOfficeId: string
  toOfficeId: string
  receiverId?: string | null
  price?: number
  rate?: number | null
  currency?: OrderCurrency
  marketName?: string
  products: OrderProductItem[]
  packages: OrderPackageItem[]
  comment?: string
  isNew?: boolean
  invoice?: File | null
  flightScheduleId?: string | null
}

/** Payload submitted to PATCH /orders/:id as multipart/form-data */
export interface UpdateOrderPayload {
  fromOfficeId?: string
  toOfficeId?: string
  receiverId?: string | null
  price?: number
  rate?: number | null
  currency?: OrderCurrency
  marketName?: string
  products?: OrderProductItem[]
  packages?: OrderPackageItem[]
  comment?: string | null
  isNew?: boolean
  invoice?: File | null
  tnVedCode?: string | null
  status?: OrderStatus
  flightScheduleId?: string | null
}

export type PaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID'

export interface PaymentSummary {
  orderTotalAMD: string
  totalPaidAMD: string
  remainingAMD: string
  remainingRUB: string
  paymentStatus: PaymentStatus
}

export interface Payment {
  id: string
  orderId: string
  amount: number | string
  currency: 'AMD' | 'RUB'
  createdById: string
  createdAt: string
  paymentSummary?: PaymentSummary
}

export interface CreatePaymentPayload {
  amount: number
  currency: 'AMD' | 'RUB'
}

export interface CreatePaymentResponse {
  id: string
  orderId: string
  amount: string
  currency: 'AMD' | 'RUB'
  createdById: string
  createdAt: string
  paymentSummary: PaymentSummary
}

export interface SetAdditionalChargePayload {
  amount: number
  currency?: 'AMD' | 'RUB'
}

export interface SetAdditionalChargeResponse {
  orderId: string
  price: string
  additionalCharge: string
  additionalChargeCurrency: 'AMD' | 'RUB' | null
  additionalChargeAMD: string
  totalPrice: string
  remainingBalance: string
}

export interface OriginOfficeSummary {
  officeId: string
  status: string
  totalPackagesQuantity: number
  totalActualWeight: number
}


