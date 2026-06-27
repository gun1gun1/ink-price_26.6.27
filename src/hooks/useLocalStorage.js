import { useState, useCallback } from 'react'

export function useLocalStorage(key, initialValue) {
  const [value, setValueState] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = useCallback((newValue) => {
    setValueState(prev => {
      const next = typeof newValue === 'function' ? newValue(prev) : newValue
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch (e) {
        if (e.name === 'QuotaExceededError') throw new Error('STORAGE_QUOTA_EXCEEDED')
        throw e
      }
      return next
    })
  }, [key])

  return [value, setValue]
}
