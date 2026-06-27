import { useState } from 'react'
import Button from '@/components/common/Button'
import styles from './MaterialForm.module.css'

const CURRENCIES = ['THB', 'KRW', 'USD', 'EUR', 'JPY']

export default function MaterialForm({ initial = null, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [currency, setCurrency] = useState(initial?.currency ?? 'USD')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) { setError('원재료명을 입력해 주세요.'); return }
    setError('')
    onSubmit({ name: name.trim(), currency })
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className="form-field">
        <label className="form-label">원재료명 *</label>
        <input
          className="form-input"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="예: 수지A, 안료B"
          autoFocus
        />
        {error && <span className="form-error">{error}</span>}
      </div>

      <div className="form-field">
        <label className="form-label">기준 통화 *</label>
        <select className="form-select" value={currency} onChange={e => setCurrency(e.target.value)}>
          {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className={styles.actions}>
        <Button variant="ghost" type="button" onClick={onCancel}>취소</Button>
        <Button variant="primary" type="submit">{initial ? '수정' : '추가'}</Button>
      </div>
    </form>
  )
}
