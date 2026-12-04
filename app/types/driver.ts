export interface Driver {
  id: string
  name: string
  surname: string | null
  phone: string
  createdAt?: string
  updatedAt?: string
}

export interface CreateDriverPayload {
  name: string
  surname?: string
  phone: string
}

export interface UpdateDriverPayload {
  name?: string
  surname?: string | null
  phone?: string
}

export interface DeleteDriverResponse {
  message: string
  id: string
}

export interface DriverPrintOrderReceiver {
  fullName: string | null
  phone: string | null
}

export interface DriverPrintOrderOffice {
  fullAddress: string
  phone: string
}

export interface DriverPrintOrder {
  trackingNumber: string
  receiver: DriverPrintOrderReceiver
  fromOffice: DriverPrintOrderOffice
  toOffice: DriverPrintOrderOffice
  qty: number
  totalWeight: number
}

export interface DriverOrdersPrintResponse {
  driver: {
    name: string
    surname: string | null
    phone: string
  }
  orders: DriverPrintOrder[]
}
