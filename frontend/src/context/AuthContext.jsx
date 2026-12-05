import { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

const USER_KEY = 'demandx_user'
const TOKEN_KEY = 'demandx_token'

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const save = (data) => {
    const { token, ...profile } = data
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(profile))
    setUser(profile)
    return profile
  }

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    return save(data)
  }

  const login = async (payload) => {
    const { data } = await api.post('/auth/login', payload)
    return save(data)
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  // Change the display name. The server sends back a fresh login response.
  const updateName = async (fullName) => {
    const { data } = await api.put('/account/profile', { fullName })
    return save(data)
  }

  const changePassword = async (currentPassword, newPassword) => {
    await api.put('/account/password', { currentPassword, newPassword })
  }

  return (
    <AuthContext.Provider value={{ user, register, login, logout, updateName, changePassword }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}