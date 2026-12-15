import { reactive, ref, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { Order, CreateOrderPayload, UpdateOrderPayload, OrderCurrency, OrderPackageItem, OrderProductItem } from '~/types/order'

export type RecipientType = 'myself' | 'another'

export interface OrderProductFormItem {
  name: string
  weight: string
  price?: string
}

export interface OrderPackageFormItem {
  weight: string
  length: string
  width: string
  height: string
}

export interface OrderFormState {
  recipientType: RecipientType
  receiverId: string
  fromOfficeId: string
  toOfficeId: string
  marketName: string
  products: OrderProductFormItem[]
  productDescription?: string
  productPrice: string
  currency: OrderCurrency
  isNew: boolean
  packages: OrderPackageFormItem[]
  comment: string
  invoice: File | null
  flightScheduleId: string
  // Legacy fields preserved for backward compatibility
  pieceCount?: string
  weight?: string
  length?: string
  width?: string
  height?: string
}

export function useOrderForm() {
  const { t } = useI18n()

  const form = reactive<OrderFormState>({
    recipientType: 'myself',
    receiverId: '',
    fromOfficeId: '',
    toOfficeId: '',
    marketName: '',
    products: [
      { name: '', weight: '', price: '' }
    ],
    productDescription: '',
    productPrice: '',
    currency: 'RUB',
    isNew: true,
    packages: [
      { weight: '', length: '', width: '', height: '' }
    ],
    comment: '',
    invoice: null,
    flightScheduleId: ''
  })

  const errors = reactive<Record<string, string>>({})
  const fileInputRef = ref<HTMLInputElement | null>(null)
  const initialFlightScheduleId = ref('')

  // Clear marketName error if isNew is toggled to false (used)
  watch(
    () => form.isNew,
    (isNew) => {
      if (!isNew && errors.marketName) {
        delete errors.marketName
      }
    }
  )

  const clearErrors = () => {
    Object.keys(errors).forEach(key => delete errors[key])
  }

  const addPackage = () => {
    form.packages.push({ weight: '', length: '', width: '', height: '' })
  }

  const removePackage = (index: number) => {
    if (form.packages.length > 1) {
      form.packages.splice(index, 1)
      clearErrors()
    }
  }

  const addProduct = () => {
    form.products.push({ name: '', weight: '', price: '' })
  }

  const removeProduct = (index: number) => {
    if (form.products.length > 1) {
      form.products.splice(index, 1)
      clearErrors()
    }
  }

  const resetForm = () => {
    clearErrors()
    form.recipientType = 'myself'
    form.receiverId = ''
    form.fromOfficeId = ''
    form.toOfficeId = ''
    form.marketName = ''
    form.products = [
      { name: '', weight: '', price: '' }
    ]
    form.productDescription = ''
    form.productPrice = ''
    form.currency = 'RUB'
    form.isNew = true
    form.packages = [
      { weight: '', length: '', width: '', height: '' }
    ]
    form.comment = ''
    form.invoice = null
    form.flightScheduleId = ''
    initialFlightScheduleId.value = ''
    if (fileInputRef.value) {
      fileInputRef.value.value = ''
    }
  }

  const populateForm = (order?: Order | null) => {
    clearErrors()
    if (order) {
      form.recipientType = order.receiver ? 'another' : 'myself'
      form.receiverId = order.receiver?.id || ''
      form.fromOfficeId = order.fromOffice?.id || ''
      form.toOfficeId = order.toOffice?.id || ''
      form.marketName = order.marketName || ''
      form.productDescription = order.productDescription || ''
      form.productPrice = order.productPrice !== undefined ? String(order.productPrice) : ''
      form.currency = order.currency || 'RUB'
      form.isNew = order.isNew !== undefined ? order.isNew : true
      form.comment = order.comment || ''
      form.invoice = null
      form.flightScheduleId = order.flightScheduleId || order.flightSchedule?.id || ''
      initialFlightScheduleId.value = form.flightScheduleId

      if (order.products && Array.isArray(order.products) && order.products.length > 0) {
        form.products = order.products.map(p => ({
          name: p.name || '',
          weight: p.weight !== undefined && p.weight !== null ? String(p.weight) : '',
          price: p.price !== undefined && p.price !== null ? String(p.price) : ''
        }))
      } else {
        form.products = [
          { name: '', weight: '', price: '' }
        ]
      }

      if (order.packages && Array.isArray(order.packages) && order.packages.length > 0) {
        form.packages = order.packages.map(p => ({
          weight: p.weight !== undefined && p.weight !== null ? String(p.weight) : '',
          length: p.length !== undefined && p.length !== null ? String(p.length) : '',
          width: p.width !== undefined && p.width !== null ? String(p.width) : '',
          height: p.height !== undefined && p.height !== null ? String(p.height) : ''
        }))
      } else {
        form.packages = [
          { weight: '', length: '', width: '', height: '' }
        ]
      }
    } else {
      resetForm()
    }
    if (fileInputRef.value) {
      fileInputRef.value.value = ''
    }
  }

  const triggerFileInput = () => {
    fileInputRef.value?.click()
  }

  const handleFileChange = (event: Event) => {
    const target = event.target as HTMLInputElement
    form.invoice = target.files?.[0] ?? null
  }

  const handleFileDrop = (event: DragEvent) => {
    const file = event.dataTransfer?.files?.[0] ?? null
    if (file) {
      form.invoice = file
    }
  }

  const removeFile = () => {
    form.invoice = null
    if (fileInputRef.value) {
      fileInputRef.value.value = ''
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const validate = (canEditAllDetails: boolean): boolean => {
    clearErrors()
    let isValid = true

    if (form.recipientType === 'another' && !form.receiverId) {
      errors.receiverId = t('orders.errReceiverRequired')
      isValid = false
    }

    // When editing in non-registered status, only recipient can be edited
    if (!canEditAllDetails) {
      return isValid
    }

    if (!form.fromOfficeId) {
      errors.fromOfficeId = t('orders.errFromOfficeRequired')
      isValid = false
    }

    if (!form.toOfficeId) {
      errors.toOfficeId = t('orders.errToOfficeRequired')
      isValid = false
    }

    if (form.fromOfficeId && form.toOfficeId && form.fromOfficeId === form.toOfficeId) {
      errors.toOfficeId = t('orders.errSameOffice')
      isValid = false
    }

    // marketName is required only when item is new
    if (form.isNew && !form.marketName.trim()) {
      errors.marketName = t('orders.errMarketNameRequired')
      isValid = false
    }

    // ── Product validation ──────────────────────────────────────────────────
    if (!form.products || form.products.length === 0) {
      errors.products = t('orders.errProductRequired') || 'At least one product is required'
      isValid = false
    } else {
      form.products.forEach((prod, index) => {
        if (!prod.name || !prod.name.trim()) {
          errors[`product_${index}_name`] = t('orders.errProductNameRequired') || 'Product name is required'
          isValid = false
        }

        const weight = parseFloat(prod.weight)
        if (!prod.weight || isNaN(weight) || weight <= 0) {
          errors[`product_${index}_weight`] = t('orders.errProductWeightRequired') || 'A valid product weight is required'
          isValid = false
        }

        if (prod.price && prod.price.trim() !== '') {
          const price = parseFloat(prod.price)
          if (isNaN(price) || price < 0) {
            errors[`product_${index}_price`] = t('orders.errProductPriceInvalid') || 'Product price must be non-negative'
            isValid = false
          }
        }
      })
    }

    // ── Package validation ──────────────────────────────────────────────────
    if (!form.packages || form.packages.length === 0) {
      errors.packages = t('orders.errPackageRequired') || 'At least one package is required'
      isValid = false
    } else {
      form.packages.forEach((pkg, index) => {
        const weight = parseFloat(pkg.weight)
        if (!pkg.weight || isNaN(weight) || weight <= 0) {
          errors[`package_${index}_weight`] = t('orders.errWeightRequired')
          isValid = false
        }

        const length = parseFloat(pkg.length)
        if (!pkg.length || isNaN(length) || length <= 0) {
          errors[`package_${index}_length`] = t('orders.errLengthRequired')
          isValid = false
        }

        const width = parseFloat(pkg.width)
        if (!pkg.width || isNaN(width) || width <= 0) {
          errors[`package_${index}_width`] = t('orders.errWidthRequired')
          isValid = false
        }

        const height = parseFloat(pkg.height)
        if (!pkg.height || isNaN(height) || height <= 0) {
          errors[`package_${index}_height`] = t('orders.errHeightRequired')
          isValid = false
        }
      })
    }

    return isValid
  }

  const buildPayload = (
    isEditing: boolean,
    canEditAllDetails: boolean,
    calculatedPrice: number | null,
    rate?: number | null
  ): CreateOrderPayload | UpdateOrderPayload => {
    if (isEditing && !canEditAllDetails) {
      return {
        receiverId: form.recipientType === 'another' ? form.receiverId : ''
      }
    }

    const productItems: OrderProductItem[] = form.products.map((prod, idx) => {
      const priceVal = prod.price && `${prod.price}`.trim() !== '' ? parseFloat(prod.price) : null
      return {
        name: prod.name.trim(),
        weight: parseFloat(prod.weight) || 0,
        price: priceVal !== null && !isNaN(priceVal) ? priceVal : null,
        sortOrder: idx
      }
    })

    const packageItems: OrderPackageItem[] = form.packages.map((pkg, idx) => ({
      weight: parseFloat(pkg.weight) || 0,
      length: parseFloat(pkg.length) || 0,
      width: parseFloat(pkg.width) || 0,
      height: parseFloat(pkg.height) || 0,
      sortOrder: idx
    }))

    const payload: CreateOrderPayload = {
      fromOfficeId: form.fromOfficeId,
      toOfficeId: form.toOfficeId,
      price: calculatedPrice !== null ? calculatedPrice : undefined,
      currency: form.currency || 'USD',
      marketName: form.isNew ? form.marketName.trim() : '',
      products: productItems,
      packages: packageItems,
      isNew: form.isNew,
      comment: form.comment.trim() || undefined,
      invoice: form.invoice || null
    }

    if (!isEditing && rate !== undefined && rate !== null) {
      payload.rate = rate
    }

    if (form.recipientType === 'another' && form.receiverId) {
      payload.receiverId = form.receiverId
    } else if (isEditing) {
      payload.receiverId = ''
    }

    if (form.flightScheduleId) {
      payload.flightScheduleId = form.flightScheduleId
    } else if (isEditing && initialFlightScheduleId.value) {
      payload.flightScheduleId = null
    }

    return payload
  }

  return {
    form,
    errors,
    fileInputRef,
    clearErrors,
    addPackage,
    removePackage,
    addProduct,
    removeProduct,
    resetForm,
    populateForm,
    triggerFileInput,
    handleFileChange,
    handleFileDrop,
    removeFile,
    formatFileSize,
    validate,
    buildPayload
  }
}
