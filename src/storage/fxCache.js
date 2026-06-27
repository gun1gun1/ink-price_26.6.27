import { FX_CACHE_KEY } from '@/constants/storageKeys'

export function getFxCache() {
  try {
    return JSON.parse(localStorage.getItem(FX_CACHE_KEY)) ?? null
  } catch {
    return null
  }
}

export function saveFxCache(obj) {
  try {
    localStorage.setItem(FX_CACHE_KEY, JSON.stringify(obj))
  } catch (e) {
    if (e.name === 'QuotaExceededError') throw new Error('STORAGE_QUOTA_EXCEEDED')
    throw e
  }
}
