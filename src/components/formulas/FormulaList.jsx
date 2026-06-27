import { useContext } from 'react'
import { AppContext } from '@/App'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import styles from './FormulaList.module.css'

export default function FormulaList({ onEdit, onDelete }) {
  const { formulas, materials } = useContext(AppContext)

  if (!formulas.length) {
    return (
      <EmptyState
        icon="🔬"
        title="잉크 조성이 없습니다"
        description="조성을 추가하면 원재료 비율과 단가를 계산할 수 있습니다."
      />
    )
  }

  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>조성명</th>
            <th>공장</th>
            <th>원재료 수</th>
            <th>마지막 수정</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {formulas.map(f => (
            <tr key={f.id} className={styles.row}>
              <td className={styles.nameCell}>
                <strong>{f.name}</strong>
                <div className={styles.preview}>
                  {f.ingredients.map(i => {
                    const mat = materials.find(m => m.id === i.material_id)
                    return mat ? <span key={i.material_id} className={styles.chip}>{mat.name} {i.ratio_pct}%</span> : null
                  })}
                </div>
              </td>
              <td><Badge variant="default">{f.factory}</Badge></td>
              <td>{f.ingredients.length}종</td>
              <td className={styles.date}>{f.updated_at}</td>
              <td className={styles.actions}>
                <Button variant="ghost" size="sm" onClick={() => onEdit(f)}>수정</Button>
                <Button variant="danger" size="sm" onClick={() => onDelete(f)}>삭제</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
