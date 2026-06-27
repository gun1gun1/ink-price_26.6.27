import { todayIso, daysDiff } from './date'

const FX_API = 'https://api.frankfurter.app/latest?from=THB&to=USD,KRW,EUR,JPY'

export async function fetchFxRates() {
  const res = await fetch(FX_API)
  if (!res.ok) throw new Error(`FX_API_ERROR ${res.status}`)
  const data = await res.json()
  return {
    base: 'THB',
    rates: data.rates,   // { USD, KRW, EUR, JPY }  — 1 THB = x unit
    fetched_at: new Date().toISOString(),
    rate_date: data.date,
  }
}

export function isCacheToday(fetched_at) {
  if (!fetched_at) return false
  return fetched_at.slice(0, 10) === todayIso()
}

export function isCacheStale(fetched_at) {
  if (!fetched_at) return true
  return daysDiff(fetched_at, todayIso()) >= 2
}
