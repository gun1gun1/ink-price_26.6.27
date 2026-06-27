import { MATERIALS_KEY } from '@/constants/storageKeys'

export function getMaterials() {
  try {
    return JSON.parse(localStorage.getItem(MATERIALS_KEY)) ?? []
  } catch {
    return []
  }
}

export function saveMaterials(arr) {
  try {
    localStorage.setItem(MATERIALS_KEY, JSON.stringify(arr))
  } catch (e) {
    if (e.name === 'QuotaExceededError') throw new Error('STORAGE_QUOTA_EXCEEDED')
    throw e
  }
}
