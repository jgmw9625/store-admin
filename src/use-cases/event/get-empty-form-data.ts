import type { EventForm } from './defined'

export const getEmptyFormData = (): EventForm => ({
  title: '',
  description: '',
  location: '',
  dateTimeRange: null,
})
