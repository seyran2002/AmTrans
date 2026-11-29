export interface Receiver {
  id: string
  code?: string | null
  firstName: string
  lastName: string
  phoneNumber: string
  userId?: string
  createdAt?: string
  updatedAt?: string
}

export interface CreateReceiverPayload {
  firstName: string
  lastName: string
  phoneNumber: string
}

export interface UpdateReceiverPayload {
  firstName?: string
  lastName?: string
  phoneNumber?: string
}
