export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function formatDate(isoStr) {
  if (!isoStr) return ''
  return isoStr.slice(0, 10)
}

export function formatDateTime(isoStr) {
  if (!isoStr) return ''
  return isoStr.slice(0, 16).replace('T', ' ')
}

export function daysDiff(isoStrA, isoStrB) {
  const a = new Date(isoStrA)
  const b = new Date(isoStrB)
  return Math.abs(Math.floor((b - a) / 86_400_000))
}

export function isToday(isoStr) {
  if (!isoStr) return false
  return isoStr.slice(0, 10) === todayIso()
}
