import { useLocalStorage } from './useLocalStorage'
import { RESULTS_KEY } from '@/constants/storageKeys'
import { generateId } from '@/utils/id'
import { todayIso } from '@/utils/date'

export function useResults() {
  const [results, setResults] = useLocalStorage(RESULTS_KEY, [])

  function addResult({ formula_snapshot, cost_thb, cost_krw, cost_usd, exchange_rates, rate_date, breakdown }) {
    const result = {
      id: generateId('res'),
      formula_snapshot,
      calc_date: todayIso(),
      cost_thb,
      cost_krw,
      cost_usd,
      exchange_rates,
      rate_date,
      breakdown,
    }
    setResults(prev => [...prev, result])
    return result
  }

  function getRecentResults(n = 3) {
    return [...results]
      .sort((a, b) => b.calc_date.localeCompare(a.calc_date))
      .slice(0, n)
  }

  function getResultById(id) {
    return results.find(r => r.id === id) ?? null
  }

  // 전체 이력 날짜 내림차순
  function getSortedResults() {
    return [...results].sort((a, b) => b.calc_date.localeCompare(a.calc_date))
  }

  return {
    results,
    addResult,
    getRecentResults,
    getResultById,
    getSortedResults,
  }
}
