import { createContext, useContext, useEffect, useState } from 'react'
import { registerUser, loginUser, logoutUser, getStoredProfile } from '../lib/auth'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Charger le profil depuis le token stocké
  useEffect(() => {
    async function loadSession() {
      const storedProfile = await getStoredProfile()
      if (storedProfile) {
        setUser({ id: storedProfile.id, email: storedProfile.email })
        setProfile(storedProfile)
      }
      setLoading(false)
    }
    loadSession()
  }, [])

  async function signUp({ email, password, fullName, role = 'student' }) {
    const data = await registerUser({ email, password, fullName, role })
    setUser({ id: data.id, email: data.email })
    setProfile(data)
    return data
  }

  async function signIn({ email, password }) {
    const data = await loginUser({ email, password })
    setUser({ id: data.id, email: data.email })
    setProfile(data)
    return data
  }

  async function signOut() {
    logoutUser()
    setUser(null)
    setProfile(null)
  }

  const role        = profile?.roles?.name ?? null
  const isAdmin     = role === 'admin'
  const isProfessor = role === 'professor' || role === 'admin'
  const isStudent   = role === 'student'

  return (
    <AuthContext.Provider value={{
      user, profile, loading,
      role, isAdmin, isProfessor, isStudent,
      signUp, signIn, signOut,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
