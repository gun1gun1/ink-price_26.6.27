import { FORMULAS_KEY } from '@/constants/storageKeys'

export function getFormulas() {
  try {
    return JSON.parse(localStorage.getItem(FORMULAS_KEY)) ?? []
  } catch {
    return []
  }
}

export function saveFormulas(arr) {
  try {
    localStorage.setItem(FORMULAS_KEY, JSON.stringify(arr))
  } catch (e) {
    if (e.name === 'QuotaExceededError') throw new Error('STORAGE_QUOTA_EXCEEDED')
    throw e
  }
}
