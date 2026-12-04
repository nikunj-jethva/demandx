import api from './api'

// Public
export const fetchLiveProducts = async () => {
  const { data } = await api.get('/products')
  return data
}

export const fetchProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`)
  return data
}

// Entrepreneur only
export const createProduct = async (payload) => {
  const { data } = await api.post('/entrepreneur/products', payload)
  return data
}

export const fetchMyProducts = async () => {
  const { data } = await api.get('/entrepreneur/products')
  return data
}

export const updateProduct = async (id, payload) => {
  const { data } = await api.put(`/entrepreneur/products/${id}`, payload)
  return data
}

export const deleteProduct = (id) => api.delete(`/entrepreneur/products/${id}`)