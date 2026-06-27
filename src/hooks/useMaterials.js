import { useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { MATERIALS_KEY, PRICE_HISTORY_KEY } from '@/constants/storageKeys'
import { generateId } from '@/utils/id'
import { todayIso } from '@/utils/date'

export function useMaterials() {
  const [materials, setMaterials] = useLocalStorage(MATERIALS_KEY, [])
  const [priceHistory, setPriceHistory] = useLocalStorage(PRICE_HISTORY_KEY, [])

  // Map<material_id, sorted price entries[]> — 최신 순 정렬
  const priceMap = useMemo(() => {
    const map = new Map()
    for (const entry of priceHistory) {
      const arr = map.get(entry.material_id) ?? []
      arr.push(entry)
      map.set(entry.material_id, arr)
    }
    // effective_date 내림차순 정렬
    map.forEach((arr) => arr.sort((a, b) => b.effective_date.localeCompare(a.effective_date)))
    return map
  }, [priceHistory])

  function addMaterial({ name, currency }) {
    const mat = {
      id: generateId('mat'),
      name,
      currency,
      created_at: todayIso(),
    }
    setMaterials(prev => [...prev, mat])
    return mat
  }

  function updateMaterial(id, patch) {
    setMaterials(prev => prev.map(m => m.id === id ? { ...m, ...patch } : m))
  }

  function deleteMaterial(id) {
    setMaterials(prev => prev.filter(m => m.id !== id))
    setPriceHistory(prev => prev.filter(p => p.material_id !== id))
  }

  function addPriceEntry({ material_id, price_per_kg, currency, effective_date }) {
    const entry = {
      id: generateId('ph'),
      material_id,
      price_per_kg: Number(price_per_kg),
      currency,
      effective_date,
    }
    setPriceHistory(prev => [...prev, entry])
    return entry
  }

  function deletePriceEntry(id) {
    setPriceHistory(prev => prev.filter(p => p.id !== id))
  }

  function getLatestPrice(materialId, beforeDate = null) {
    const entries = priceMap.get(materialId) ?? []
    if (!entries.length) return null
    if (!beforeDate) return entries[0]
    const filtered = entries.filter(e => e.effective_date <= beforeDate)
    return filtered[0] ?? null
  }

  function getPriceEntriesFor(materialId) {
    return priceMap.get(materialId) ?? []
  }

  return {
    materials,
    priceHistory,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    addPriceEntry,
    deletePriceEntry,
    getLatestPrice,
    getPriceEntriesFor,
  }
}
