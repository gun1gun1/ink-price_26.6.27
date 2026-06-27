import { SETTINGS_KEY } from '@/constants/storageKeys'

export function getSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) ?? {}
  } catch {
    return {}
  }
}

export function saveSettings(obj) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(obj))
  } catch (e) {
    if (e.name === 'QuotaExceededError') throw new Error('STORAGE_QUOTA_EXCEEDED')
    throw e
  }
}
