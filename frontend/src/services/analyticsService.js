import api from './api'

export const fetchOverview = async () => {
  const { data } = await api.get('/entrepreneur/analytics/overview')
  return data
}

export const fetchFeedbackFeed = async () => {
  const { data } = await api.get('/entrepreneur/analytics/feedback')
  return data
}