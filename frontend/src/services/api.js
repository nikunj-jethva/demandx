import axios from 'axios'

// On your laptop this is localhost. On the live site, Vercel sets VITE_API_URL
// to the Render backend address, for example https://demandx-api.onrender.com/api
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
})

// Attach the login token to every request, if there is one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('demandx_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api