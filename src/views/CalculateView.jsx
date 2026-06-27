import { useState, useContext, useMemo } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import StepIndicator from '@/components/calculate/StepIndicator'
import FxRatePanel from '@/components/calculate/FxRatePanel'
import { calcInkCost } from '@/utils/calc'
import { todayIso } from '@/utils/date'
import styles from './CalculateView.module.css'

export default function CalculateView() {
  const {
    formulas, materials, getLatestPrice,
    activeFx, manualMode, manualRates,
    addResult, navigateTo, showToast,
  } = useContext(AppContext)

  const [step, setStep] = useState(1)
  const [selectedFormulaId, setSelectedFormulaId] = useState('')
  const [refDate, setRefDate] = useState(todayIso())

  const selectedFormula = formulas.find(f => f.id === selectedFormulaId) ?? null

  // 선택된 조성의 원재료별 최신 가격 체크
  const missingPrices = useMemo(() => {
    if (!selectedFormula) return []
    return selectedFormula.ingredients
      .filter(i => !getLatestPrice(i.material_id, refDate))
      .map(i => {
        const mat = materials.find(m => m.id === i.material_id)
        return mat?.name ?? i.material_id
      })
  }, [selectedFormula, refDate, getLatestPrice, materials])

  const ratioTotal = useMemo(() => {
    if (!selectedFormula) return 0
    return selectedFormula.ingredients.reduce((s, i) => s + i.ratio_pct, 0)
  }, [selectedFormula])

  const canProceedStep1 = selectedFormula && selectedFormula.ingredients.length > 0 && ratioTotal === 100
  const canProceedStep2 = canProceedStep1 && missingPrices.length === 0

  const manualRatesValid = useMemo(() => {
    if (!manualMode) return true
    return ['USD', 'KRW', 'EUR', 'JPY'].every(c => manualRates[c] && Number(manualRates[c]) > 0)
  }, [manualMode, manualRates])

  function handleCalculate() {
    if (!activeFx?.rates) { showToast('환율 정보가 없습니다.', 'error'); return }

    // priceMap 구성
    const priceMap = new Map()
    for (const i of selectedFormula.ingredients) {
      const entry = getLatestPrice(i.material_id, refDate)
      if (!entry) { showToast('일부 원재료의 가격이 없습니다.', 'error'); return }
      const mat = materials.find(m => m.id === i.material_id)
      priceMap.set(i.material_id, { ...entry, name: mat?.name ?? i.material_id })
    }

    let result
    try {
      result = calcInkCost({ formula: selectedFormula, priceMap, fxRates: activeFx.rates })
    } catch (e) {
      showToast(`계산 오류: ${e.message}`, 'error')
      return
    }

    const saved = addResult({
      formula_snapshot: { ...selectedFormula },
      cost_thb: result.cost_thb,
      cost_krw: result.cost_krw,
      cost_usd: result.cost_usd,
      exchange_rates: activeFx.rates,
      rate_date: activeFx.rate_date,
      breakdown: result.breakdown,
    })

    showToast('계산이 완료되었습니다!', 'success')
    navigateTo('result', { id: saved.id })
  }

  return (
    <div className={styles.page}>
      <h1 className="section-title">단가 계산</h1>
      <StepIndicator current={step} />

      {/* Step 1: 조성 선택 */}
      {step === 1 && (
        <div className="card">
          <h2 className={styles.stepTitle}>1단계: 잉크 조성 선택</h2>
          {formulas.length === 0 ? (
            <p className={styles.warn}>
              등록된 잉크 조성이 없습니다.{' '}
              <button className={styles.link} onClick={() => navigateTo('formulas')}>조성 관리</button>에서 추가해 주세요.
            </p>
          ) : (
            <div className={styles.formulaList}>
              {formulas.map(f => {
                const ratio = f.ingredients.reduce((s, i) => s + i.ratio_pct, 0)
                const isValid = f.ingredients.length > 0 && ratio === 100
                return (
                  <button
                    key={f.id}
                    className={[styles.formulaCard, selectedFormulaId === f.id ? styles.selected : '', !isValid ? styles.invalid : ''].join(' ')}
                    onClick={() => setSelectedFormulaId(f.id)}
                    disabled={!isValid}
                  >
                    <div className={styles.fName}>{f.name}</div>
                    <div className={styles.fMeta}>
                      <Badge variant="default">{f.factory}</Badge>
                      <span>{f.ingredients.length}종</span>
                      {!isValid && <Badge variant="danger">비율 오류</Badge>}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
          <div className={styles.actions}>
            <Button variant="primary" disabled={!canProceedStep1} onClick={() => setStep(2)}>다음 →</Button>
          </div>
        </div>
      )}

      {/* Step 2: 가격 기준일 */}
      {step === 2 && selectedFormula && (
        <div className="card">
          <h2 className={styles.stepTitle}>2단계: 가격 기준일 선택</h2>
          <div className={styles.dateRow}>
            <div className="form-field" style={{maxWidth:240}}>
              <label className="form-label">가격 기준일</label>
              <input
                className="form-input"
                type="date"
                value={refDate}
                onChange={e => setRefDate(e.target.value)}
              />
              <span className="form-error" style={{color: 'var(--color-text-muted)', fontStyle:'italic'}}>
                이 날짜 기준 가장 최근 등록된 가격을 사용합니다.
              </span>
            </div>
          </div>

          {missingPrices.length > 0 && (
            <div className={styles.missingWarn}>
              <strong>⚠️ 다음 원재료의 {refDate} 기준 가격이 없습니다:</strong>
              <ul>
                {missingPrices.map(name => <li key={name}><Badge variant="danger">{name}</Badge></li>)}
              </ul>
              <p className={styles.missingHint}>
                <button className={styles.link} onClick={() => navigateTo('materials')}>원재료 관리</button>에서 가격 이력을 추가해 주세요.
              </p>
            </div>
          )}

          <div className={styles.pricePreview}>
            <h3 className={styles.previewTitle}>적용 예정 가격</h3>
            <table className={styles.previewTable}>
              <thead>
                <tr><th>원재료</th><th>비율</th><th>가격</th><th>유효 시작일</th></tr>
              </thead>
              <tbody>
                {selectedFormula.ingredients.map(i => {
                  const mat = materials.find(m => m.id === i.material_id)
                  const price = getLatestPrice(i.material_id, refDate)
                  return (
                    <tr key={i.material_id}>
                      <td>{mat?.name ?? i.material_id}</td>
                      <td>{i.ratio_pct}%</td>
                      <td>{price ? `${price.price_per_kg.toLocaleString()} ${price.currency}/kg` : <Badge variant="danger">없음</Badge>}</td>
                      <td>{price?.effective_date ?? '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => setStep(1)}>← 이전</Button>
            <Button variant="primary" disabled={!canProceedStep2} onClick={() => setStep(3)}>다음 →</Button>
          </div>
        </div>
      )}

      {/* Step 3: 환율 확인 + 계산 */}
      {step === 3 && selectedFormula && (
        <div className="card">
          <h2 className={styles.stepTitle}>3단계: 환율 확인 및 계산</h2>
          <FxRatePanel />
          <div className={styles.actions} style={{marginTop: 'var(--space-6)'}}>
            <Button variant="ghost" onClick={() => setStep(2)}>← 이전</Button>
            <Button
              variant="primary"
              size="lg"
              onClick={handleCalculate}
              disabled={!activeFx?.rates || !manualRatesValid}
            >
              🧮 계산하기
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
