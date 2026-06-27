import { useState, useCallback, useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { FX_CACHE_KEY } from '@/constants/storageKeys'
import { fetchFxRates, isCacheToday, isCacheStale } from '@/utils/fx'

export function useFxRate() {
  const [fxCache, setFxCache] = useLocalStorage(FX_CACHE_KEY, null)
  const [isLoading, setIsLoading] = useState(false)
  const [fxError, setFxError] = useState(null)
  const [manualMode, setManualMode] = useState(false)
  const [manualRates, setManualRatesState] = useState({
    USD: '', KRW: '', EUR: '', JPY: '',
  })
  const [manualDate, setManualDate] = useState('')

  const isFxStale = fxCache ? isCacheStale(fxCache.fetched_at) : true
  const activeFx = manualMode
    ? { base: 'THB', rates: Object.fromEntries(Object.entries(manualRates).map(([k,v]) => [k, Number(v)])), rate_date: manualDate, fetched_at: null }
    : fxCache

  const refreshFx = useCallback(async () => {
    setIsLoading(true)
    setFxError(null)
    try {
      const data = await fetchFxRates()
      setFxCache(data)
      setManualMode(false)
    } catch (e) {
      setFxError('환율 자동 조회에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }, [setFxCache])

  // 최초 마운트 시 캐시 없거나 당일 아니면 fetch 시도
  useEffect(() => {
    if (!fxCache || !isCacheToday(fxCache.fetched_at)) {
      refreshFx()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function setManualRates(rates, date = '') {
    setManualRatesState(rates)
    setManualDate(date)
  }

  function enterManualMode() {
    setManualMode(true)
    setFxError(null)
  }

  function exitManualMode() {
    setManualMode(false)
  }

  return {
    fxCache,
    activeFx,
    isLoading,
    isFxStale,
    fxError,
    manualMode,
    manualRates,
    manualDate,
    refreshFx,
    setManualRates,
    enterManualMode,
    exitManualMode,
  }
}
