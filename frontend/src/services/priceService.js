import api from './api'

// Which price did the logged-in user vote for? Returns a number, or null if no vote yet.
export const fetchMyPriceVote = async (productId) => {
  const { data } = await api.get(`/price-votes/${productId}/mine`)
  return data.price
}

export const castPriceVote = (productId, price) =>
  api.put(`/price-votes/${productId}`, { price })

export const removePriceVote = (productId) => api.delete(`/price-votes/${productId}`)

// Founder only: vote counts for every idea that has price options
export const fetchPriceResults = async () => {
  const { data } = await api.get('/entrepreneur/price-results')
  return data
}