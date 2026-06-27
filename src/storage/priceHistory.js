import { PRICE_HISTORY_KEY } from '@/constants/storageKeys'

export function getPriceHistory() {
  try {
    return JSON.parse(localStorage.getItem(PRICE_HISTORY_KEY)) ?? []
  } catch {
    return []
  }
}

export function savePriceHistory(arr) {
  try {
    localStorage.setItem(PRICE_HISTORY_KEY, JSON.stringify(arr))
  } catch (e) {
    if (e.name === 'QuotaExceededError') throw new Error('STORAGE_QUOTA_EXCEEDED')
    throw e
  }
}
