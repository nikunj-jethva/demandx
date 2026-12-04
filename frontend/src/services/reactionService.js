import api from './api'

export const fetchStats = async (productId) => {
  const { data } = await api.get(`/products/${productId}/stats`)
  return data
}

export const fetchFeedback = async (productId) => {
  const { data } = await api.get(`/products/${productId}/feedback`)
  return data
}

export const postFeedback = async (productId, text) => {
  const { data } = await api.post(`/products/${productId}/feedback`, { text })
  return data
}

export const deleteFeedback = (feedbackId) => api.delete(`/feedback/${feedbackId}`)

// Founder replies
export const replyToFeedback = async (feedbackId, text) => {
  const { data } = await api.put(`/entrepreneur/feedback/${feedbackId}/reply`, { text })
  return data
}

export const deleteReply = async (feedbackId) => {
  const { data } = await api.delete(`/entrepreneur/feedback/${feedbackId}/reply`)
  return data
}

// Which reactions the logged-in user already made, for example ["INTEREST"]
export const fetchMine = async (productId) => {
  const { data } = await api.get(`/reactions/${productId}/mine`)
  return data
}

export const addReaction = (productId, type) => api.put(`/reactions/${productId}/${type}`)

export const removeReaction = (productId, type) => api.delete(`/reactions/${productId}/${type}`)