import { useContext } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import CostHighlight from '@/components/result/CostHighlight'
import IngredientBreakdown from '@/components/result/IngredientBreakdown'
import styles from './ResultView.module.css'

export default function ResultView() {
  const { viewParams, getResultById, navigateTo } = useContext(AppContext)

  const result = viewParams.result ?? (viewParams.id ? getResultById(viewParams.id) : null)

  if (!result) {
    return (
      <div className={styles.page}>
        <p>결과를 찾을 수 없습니다.</p>
        <Button variant="primary" onClick={() => navigateTo('calculate')}>새 계산 시작</Button>
      </div>
    )
  }

  const { formula_snapshot: fs, cost_thb, cost_krw, cost_usd, exchange_rates, rate_date, calc_date, breakdown } = result

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className="section-title" style={{margin:0}}>{fs.name}</h1>
          <span className={styles.meta}>
            태국 공장 · 계산일: {calc_date} · 환율 기준일: {rate_date ?? '직접 입력'}
          </span>
        </div>
        <div className={styles.headerActions}>
          <Button variant="ghost" onClick={() => navigateTo('calculate')}>새 계산</Button>
          <Button variant="ghost" onClick={() => navigateTo('history')}>이력 목록</Button>
        </div>
      </div>

      <CostHighlight cost_thb={cost_thb} cost_krw={cost_krw} cost_usd={cost_usd} />

      <div className="card">
        <IngredientBreakdown breakdown={breakdown ?? []} totalThb={cost_thb} />
      </div>

      <div className="card">
        <h3 className={styles.sectionLabel}>적용 환율 (1 THB 기준)</h3>
        <div className={styles.rateGrid}>
          {exchange_rates && Object.entries(exchange_rates).map(([cur, rate]) => (
            <div key={cur} className={styles.rateItem}>
              <span className={styles.rateCur}>{cur}</span>
              <span className={styles.rateVal}>{typeof rate === 'number' ? rate.toFixed(4) : rate}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
