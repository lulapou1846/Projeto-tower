
import { useState, useEffect, useCallback } from 'react'
import { lumi } from '../lib/lumi'

export const useAuth = () => {
  const [user, setUser] = useState(lumi.auth.user)
  const [isAuthenticated, setIsAuthenticated] = useState(lumi.auth.isAuthenticated)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = lumi.auth.onAuthChange(({ isAuthenticated, user }) => {
      setIsAuthenticated(isAuthenticated)
      setUser(user)
      setLoading(false)
    })
    
    setLoading(false)
    return unsubscribe
  }, [])

  const signIn = useCallback(async () => {
    try {
      const { user } = await lumi.auth.signIn()
      return user
    } catch (error) {
      console.error('Erro no login:', error)
      throw error
    }
  }, [])

  const signOut = useCallback(() => {
    lumi.auth.signOut()
  }, [])

  return { user, isAuthenticated, loading, signIn, signOut }
}
