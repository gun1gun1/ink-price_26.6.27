import { useContext } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import styles from './FxRatePanel.module.css'

const CURRENCIES = ['USD', 'KRW', 'EUR', 'JPY']

export default function FxRatePanel() {
  const {
    activeFx, isLoading, isFxStale, fxError,
    manualMode, manualRates, manualDate,
    refreshFx, setManualRates, enterManualMode, exitManualMode,
  } = useContext(AppContext)

  function handleManualChange(key, val) {
    setManualRates({ ...manualRates, [key]: val }, manualDate)
  }

  if (fxError && !manualMode) {
    return (
      <div className={styles.errorBanner}>
        <span className={styles.errorIcon}>⚠️</span>
        <div>
          <strong>환율 자동 조회 실패</strong>
          <p>{fxError}</p>
        </div>
        <div className={styles.errorActions}>
          <Button variant="ghost" size="sm" onClick={refreshFx} disabled={isLoading}>재시도</Button>
          <Button variant="primary" size="sm" onClick={enterManualMode}>직접 입력</Button>
        </div>
      </div>
    )
  }

  if (manualMode) {
    return (
      <div className={styles.manualWrap}>
        <div className={styles.manualHeader}>
          <strong>환율 직접 입력</strong>
          <span className={styles.manualSub}>1 THB = ?</span>
        </div>
        <div className={styles.manualGrid}>
          {CURRENCIES.map(cur => (
            <div key={cur} className="form-field">
              <label className="form-label">{cur}</label>
              <input
                className="form-input"
                type="number"
                step="0.0001"
                min="0"
                value={manualRates[cur] ?? ''}
                onChange={e => handleManualChange(cur, e.target.value)}
                placeholder="0.0000"
              />
            </div>
          ))}
          <div className="form-field">
            <label className="form-label">환율 기준일</label>
            <input
              className="form-input"
              type="date"
              value={manualDate}
              onChange={e => setManualRates(manualRates, e.target.value)}
            />
          </div>
        </div>
        <div className={styles.manualFooter}>
          <Button variant="ghost" size="sm" onClick={exitManualMode}>자동 조회로 전환</Button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      {isFxStale && (
        <div className={styles.staleBanner}>
          <span>⚠️ 환율 정보가 2일 이상 경과됐습니다.</span>
          <Button variant="ghost" size="sm" onClick={refreshFx} disabled={isLoading}>
            {isLoading ? '조회 중...' : '환율 재조회'}
          </Button>
        </div>
      )}
      <div className={styles.rateGrid}>
        {activeFx && CURRENCIES.map(cur => (
          <div key={cur} className={styles.rateCard}>
            <span className={styles.curLabel}>THB → {cur}</span>
            <span className={styles.rateVal}>
              {activeFx.rates?.[cur] != null
                ? `1 THB = ${activeFx.rates[cur].toFixed(4)} ${cur}`
                : '—'
              }
            </span>
          </div>
        ))}
      </div>
      <div className={styles.footer}>
        <span className={styles.rateDate}>
          환율 기준일: {activeFx?.rate_date ?? '—'}
          {isLoading && ' (조회 중...)'}
        </span>
        <Button variant="link" size="sm" onClick={enterManualMode}>직접 입력</Button>
      </div>
    </div>
  )
}
