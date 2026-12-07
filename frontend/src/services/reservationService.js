import api from './api'

// Public: how many paid reservations a product has
export const fetchPaidCount = async (productId) => {
  const { data } = await api.get(`/products/${productId}/reservations`)
  return data.paid
}

// Has the logged-in user already reserved this product?
export const fetchMyReservation = async (productId) => {
  const { data } = await api.get(`/reservations/${productId}/mine`)
  return data.reserved
}

// Step 1: ask our backend to create a payment order
export const createReservationOrder = async (productId) => {
  const { data } = await api.post('/reservations/order', { productId })
  return data
}

// Step 2: after paying, ask our backend to verify the payment
export const verifyReservation = async (orderId, paymentId, signature) => {
  const { data } = await api.post('/reservations/verify', { orderId, paymentId, signature })
  return data
}

// Founder only: every paid reservation on my products
export const fetchOwnerReservations = async () => {
  const { data } = await api.get('/entrepreneur/reservations')
  return data
}