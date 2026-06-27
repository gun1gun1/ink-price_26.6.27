import { useContext } from 'react'
import { AppContext } from '@/App'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import styles from './MaterialList.module.css'

const CURRENCY_LABELS = { THB: '바트', KRW: '원', USD: '달러', EUR: '유로', JPY: '엔' }

export default function MaterialList({ selectedId, onSelect, onEdit, onDelete }) {
  const { materials, getPriceEntriesFor } = useContext(AppContext)

  if (!materials.length) {
    return (
      <EmptyState
        icon="🧪"
        title="원재료가 없습니다"
        description="원재료를 추가하면 가격 이력을 관리하고 잉크 단가 계산에 사용할 수 있습니다."
      />
    )
  }

  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>원재료명</th>
            <th>기준 통화</th>
            <th>최신 가격</th>
            <th>가격 이력</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {materials.map(mat => {
            const entries = getPriceEntriesFor(mat.id)
            const latest = entries[0]
            return (
              <tr
                key={mat.id}
                className={[styles.row, selectedId === mat.id ? styles.selected : ''].join(' ')}
                onClick={() => onSelect(mat.id === selectedId ? null : mat.id)}
              >
                <td className={styles.nameCell}>{mat.name}</td>
                <td>
                  <Badge variant="primary">{mat.currency}</Badge>
                  <span className={styles.currencyLabel}> {CURRENCY_LABELS[mat.currency]}</span>
                </td>
                <td className={styles.priceCell}>
                  {latest
                    ? <><strong>{latest.price_per_kg.toLocaleString()}</strong> {latest.currency}/kg</>
                    : <span className={styles.noPrice}>가격 미등록</span>
                  }
                </td>
                <td>
                  <Badge variant={entries.length > 0 ? 'default' : 'warning'}>
                    {entries.length}건
                  </Badge>
                </td>
                <td className={styles.actions} onClick={e => e.stopPropagation()}>
                  <Button variant="ghost" size="sm" onClick={() => onEdit(mat)}>수정</Button>
                  <Button variant="danger" size="sm" onClick={() => onDelete(mat)}>삭제</Button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
