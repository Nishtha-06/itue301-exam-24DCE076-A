import { createContext, useContext, useState } from 'react'
import api from '../api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [token, setToken] = useState(null)
  const role = customer?.role || null

  async function login(email, password) {
    const response = await api.post('/auth/login', { email, password })
    const { customer: signedInCustomer, token: accessToken } = response.data

    if (!signedInCustomer || !accessToken) {
      throw new Error('The server returned an incomplete login response.')
    }

    setCustomer(signedInCustomer)
    setToken(accessToken)
    return signedInCustomer
  }

  function logout() {
    setCustomer(null)
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return context
}
