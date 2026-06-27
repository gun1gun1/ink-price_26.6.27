import { useState, useContext } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import styles from './PriceHistoryPanel.module.css'

const CURRENCIES = ['THB', 'KRW', 'USD', 'EUR', 'JPY']

export default function PriceHistoryPanel({ material }) {
  const { getPriceEntriesFor, addPriceEntry, deletePriceEntry, showToast } = useContext(AppContext)
  const [showForm, setShowForm] = useState(false)
  const [price, setPrice] = useState('')
  const [currency, setCurrency] = useState(material.currency)
  const [effDate, setEffDate] = useState('')
  const [error, setError] = useState('')

  const entries = getPriceEntriesFor(material.id)

  function handleAdd(e) {
    e.preventDefault()
    if (!price || isNaN(Number(price)) || Number(price) <= 0) {
      setError('유효한 가격을 입력해 주세요.'); return
    }
    if (!effDate) { setError('유효 시작일을 선택해 주세요.'); return }
    setError('')
    addPriceEntry({ material_id: material.id, price_per_kg: Number(price), currency, effective_date: effDate })
    showToast('가격 이력이 추가되었습니다.', 'success')
    setPrice(''); setEffDate(''); setShowForm(false)
  }

  function handleDelete(entry) {
    deletePriceEntry(entry.id)
    showToast('가격 이력이 삭제되었습니다.', 'info')
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>{material.name}</h3>
          <span className={styles.sub}>가격 이력</span>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowForm(s => !s)}>
          {showForm ? '취소' : '+ 가격 추가'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className={styles.form}>
          <div className={styles.formRow}>
            <div className="form-field" style={{flex:2}}>
              <label className="form-label">kg당 가격 *</label>
              <input
                className="form-input"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={e => setPrice(e.target.value)}
                placeholder="0.00"
                autoFocus
              />
            </div>
            <div className="form-field" style={{flex:1}}>
              <label className="form-label">통화</label>
              <select className="form-select" value={currency} onChange={e => setCurrency(e.target.value)}>
                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-field" style={{flex:2}}>
              <label className="form-label">유효 시작일 *</label>
              <input
                className="form-input"
                type="date"
                value={effDate}
                onChange={e => setEffDate(e.target.value)}
              />
            </div>
          </div>
          {error && <span className="form-error">{error}</span>}
          <div className={styles.formActions}>
            <Button variant="primary" size="sm" type="submit">추가</Button>
          </div>
        </form>
      )}

      {entries.length === 0 ? (
        <p className={styles.empty}>등록된 가격 이력이 없습니다.</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>유효 시작일</th>
              <th>가격 / kg</th>
              <th>통화</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, idx) => (
              <tr key={entry.id}>
                <td>{entry.effective_date}</td>
                <td className={styles.priceVal}>
                  {entry.price_per_kg.toLocaleString()}
                  {idx === 0 && <Badge variant="success" style={{marginLeft: 6}}>최신</Badge>}
                </td>
                <td><Badge variant="primary">{entry.currency}</Badge></td>
                <td>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(entry)}>삭제</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
