import { RESULTS_KEY } from '@/constants/storageKeys'

export function getResults() {
  try {
    return JSON.parse(localStorage.getItem(RESULTS_KEY)) ?? []
  } catch {
    return []
  }
}

export function saveResults(arr) {
  try {
    localStorage.setItem(RESULTS_KEY, JSON.stringify(arr))
  } catch (e) {
    if (e.name === 'QuotaExceededError') throw new Error('STORAGE_QUOTA_EXCEEDED')
    throw e
  }
}
