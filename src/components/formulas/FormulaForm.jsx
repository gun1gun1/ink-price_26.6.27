import { useState, useContext } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import RatioBar from './RatioBar'
import styles from './FormulaForm.module.css'

export default function FormulaForm({ initial = null, onSubmit, onCancel }) {
  const { materials } = useContext(AppContext)

  const [name, setName] = useState(initial?.name ?? '')
  const [ingredients, setIngredients] = useState(
    initial?.ingredients?.length ? initial.ingredients.map(i => ({ ...i })) : [{ material_id: '', ratio_pct: '' }]
  )
  const [error, setError] = useState('')

  function setIngredient(idx, patch) {
    setIngredients(prev => prev.map((item, i) => i === idx ? { ...item, ...patch } : item))
  }

  function addRow() {
    setIngredients(prev => [...prev, { material_id: '', ratio_pct: '' }])
  }

  function removeRow(idx) {
    setIngredients(prev => prev.filter((_, i) => i !== idx))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) { setError('잉크 조성명을 입력해 주세요.'); return }
    const filled = ingredients.filter(i => i.material_id && i.ratio_pct !== '')
    if (filled.length === 0) { setError('원재료를 하나 이상 추가해 주세요.'); return }

    const invalids = filled.filter(i => isNaN(Number(i.ratio_pct)) || Number(i.ratio_pct) <= 0)
    if (invalids.length) { setError('비율은 0보다 큰 숫자여야 합니다.'); return }

    const total = filled.reduce((s, i) => s + Number(i.ratio_pct), 0)
    if (Math.round(total * 100) !== 10000) { setError('투입 비율 합이 정확히 100%여야 합니다.'); return }

    const ids = filled.map(i => i.material_id)
    if (new Set(ids).size !== ids.length) { setError('같은 원재료가 중복 입력되었습니다.'); return }

    setError('')
    onSubmit({
      name: name.trim(),
      ingredients: filled.map(i => ({ material_id: i.material_id, ratio_pct: Number(i.ratio_pct) })),
    })
  }

  const availableMaterials = (idx) =>
    materials.filter(m =>
      !ingredients.some((i, j) => j !== idx && i.material_id === m.id)
    )

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className="form-field">
        <label className="form-label">잉크 조성명 *</label>
        <input
          className="form-input"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="예: 잉크A"
          autoFocus
        />
      </div>

      <div className={styles.ingredientsSection}>
        <div className={styles.ingredientsHeader}>
          <span className="form-label">원재료 & 투입 비율 *</span>
          <Button variant="ghost" size="sm" type="button" onClick={addRow}>+ 행 추가</Button>
        </div>

        <RatioBar ingredients={ingredients} />

        <div className={styles.rows}>
          {ingredients.map((item, idx) => (
            <div key={idx} className={styles.row}>
              <div className={styles.rowSelect}>
                <select
                  className="form-select"
                  value={item.material_id}
                  onChange={e => setIngredient(idx, { material_id: e.target.value })}
                >
                  <option value="">원재료 선택</option>
                  {availableMaterials(idx).map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className={styles.rowInput}>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={item.ratio_pct}
                  onChange={e => setIngredient(idx, { ratio_pct: e.target.value })}
                  placeholder="0.00"
                />
                <span className={styles.pct}>%</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => removeRow(idx)}
                disabled={ingredients.length <= 1}
                aria-label="행 삭제"
              >✕</Button>
            </div>
          ))}
        </div>
      </div>

      {materials.length === 0 && (
        <p className={styles.warn}>⚠️ 등록된 원재료가 없습니다. 원재료 관리에서 먼저 추가해 주세요.</p>
      )}

      {error && <span className="form-error">{error}</span>}

      <div className={styles.actions}>
        <Button variant="ghost" type="button" onClick={onCancel}>취소</Button>
        <Button variant="primary" type="submit">{initial ? '수정' : '추가'}</Button>
      </div>
    </form>
  )
}
