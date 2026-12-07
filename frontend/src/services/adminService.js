import api from './api'

export const fetchAdminProducts = async (status) => {
  const { data } = await api.get('/admin/products', { params: { status } })
  return data
}

export const approveProduct = async (id) => {
  const { data } = await api.post(`/admin/products/${id}/approve`)
  return data
}

export const rejectProduct = async (id, reason) => {
  const { data } = await api.post(`/admin/products/${id}/reject`, { reason })
  return data
}