import api from './api'

// The city the logged-in user chose. Returns an empty string if none.
export const fetchMyCity = async () => {
  const { data } = await api.get('/account/city')
  return data.city || ''
}

// Save the city. A blank value removes it. Returns the tidied-up city.
export const saveMyCity = async (city) => {
  const { data } = await api.put('/account/city', { city })
  return data.city || ''
}

// Founder only: signals per city for each of my ideas
export const fetchLocationResults = async () => {
  const { data } = await api.get('/entrepreneur/location-results')
  return data
}