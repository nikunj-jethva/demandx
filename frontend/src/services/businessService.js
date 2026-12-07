import api from './api'

// Founder only: my public business profile
export const fetchBusinessProfile = async () => {
  const { data } = await api.get('/entrepreneur/profile')
  return data
}

export const saveBusinessProfile = async (profile) => {
  const { data } = await api.put('/entrepreneur/profile', profile)
  return data
}