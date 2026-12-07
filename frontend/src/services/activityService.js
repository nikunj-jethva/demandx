import api from './api'

// Customer only: my paid reservations and the ideas I reacted to
export const fetchMyActivity = async () => {
  const { data } = await api.get('/customer/activity')
  return data
}