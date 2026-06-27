import { useState, useCallback } from 'react'
import { SESSION_AUTH_KEY } from '@/constants/storageKeys'
import { hashPassword, verifyPassword } from '@/utils/crypto'
import { useLocalStorage } from './useLocalStorage'
import { SETTINGS_KEY } from '@/constants/storageKeys'

export function useAuth() {
  const [settings, setSettings] = useLocalStorage(SETTINGS_KEY, {})
  const [isFormulaAuthed, setIsFormulaAuthed] = useState(() =>
    sessionStorage.getItem(SESSION_AUTH_KEY) === '1'
  )

  const hasPassword = Boolean(settings.password_hash)

  const authenticate = useCallback(async (plaintext) => {
    if (!settings.password_hash) return false
    const ok = await verifyPassword(plaintext, settings.password_hash)
    if (ok) {
      sessionStorage.setItem(SESSION_AUTH_KEY, '1')
      setIsFormulaAuthed(true)
    }
    return ok
  }, [settings.password_hash])

  const setPassword = useCallback(async (plaintext) => {
    const hash = await hashPassword(plaintext)
    setSettings(prev => ({ ...prev, password_hash: hash }))
    sessionStorage.setItem(SESSION_AUTH_KEY, '1')
    setIsFormulaAuthed(true)
  }, [setSettings])

  const changePassword = useCallback(async (oldPlain, newPlain) => {
    const ok = await verifyPassword(oldPlain, settings.password_hash)
    if (!ok) return false
    const hash = await hashPassword(newPlain)
    setSettings(prev => ({ ...prev, password_hash: hash }))
    return true
  }, [settings.password_hash, setSettings])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_AUTH_KEY)
    setIsFormulaAuthed(false)
  }, [])

  const updateSettings = useCallback((patch) => {
    setSettings(prev => ({ ...prev, ...patch }))
  }, [setSettings])

  return {
    settings,
    updateSettings,
    isFormulaAuthed,
    hasPassword,
    authenticate,
    setPassword,
    changePassword,
    logout,
  }
}
