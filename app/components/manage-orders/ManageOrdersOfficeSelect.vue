<template>
  <!-- Office Selector (For ADMIN or when multiple offices available) -->
  <div v-if="availableOffices.length > 1 || isAdmin" class="w-full sm:w-auto sm:min-w-[220px]">
    <BaseSelect
      id="manage-office-select"
      :model-value="activeOfficeId || ''"
      @update:model-value="onSelect"
      :options="officeSelectOptions"
      :placeholder="t('manageOrders.selectOffice')"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import BaseSelect, { type SelectOption } from '~/components/ui/BaseSelect.vue'
import type { Office } from '~/types/office'

interface Props {
  availableOffices: Office[]
  activeOfficeId: string | null
  isAdmin: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'change', value: string): void
}>()

const { t, currentLanguage } = useI18n()

const formatOfficeName = (office?: Office): string => {
  if (!office) return '—'
  const country = office.country
  const countryName = currentLanguage.value === 'hy'
    ? (country?.hyName || country?.enName || '')
    : currentLanguage.value === 'ru'
      ? (country?.ruName || country?.enName || '')
      : (country?.enName || '')
  return [office.fullAddress, countryName].filter(Boolean).join(', ')
}

const officeSelectOptions = computed<SelectOption[]>(() => {
  const options: SelectOption[] = props.availableOffices.map(office => ({
    value: office.id,
    label: formatOfficeName(office)
  }))

  // Add "All Offices" option for admins or when multiple offices are available
  if (props.isAdmin || props.availableOffices.length > 1) {
    options.unshift({
      value: 'all',
      label: t('manageOrders.allOffices')
    })
  }

  return options
})

const onSelect = (value: string) => {
  emit('change', value)
}
</script>
