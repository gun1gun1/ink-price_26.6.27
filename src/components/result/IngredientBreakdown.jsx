import Badge from '@/components/common/Badge'
import styles from './IngredientBreakdown.module.css'

export default function IngredientBreakdown({ breakdown, totalThb }) {
  return (
    <div className={styles.wrap}>
      <h3 className={styles.title}>원재료별 기여금액</h3>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>원재료</th>
            <th>투입 비율</th>
            <th>원가 (원재료 통화)</th>
            <th>THB 환산가</th>
            <th>기여 금액 (THB)</th>
            <th>비중</th>
          </tr>
        </thead>
        <tbody>
          {breakdown.map(b => (
            <tr key={b.material_id}>
              <td className={styles.name}>{b.name}</td>
              <td className={styles.num}>{b.ratio_pct}%</td>
              <td className={styles.num}>
                {b.price_per_kg.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:4})}
                {' '}
                <Badge variant="primary">{b.currency}</Badge>
              </td>
              <td className={styles.num}>
                {b.price_thb.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:4})} THB
              </td>
              <td className={styles.num}>{b.contribution.toFixed(2)} THB</td>
              <td className={styles.num}>
                {totalThb > 0 ? ((b.contribution / totalThb) * 100).toFixed(1) : 0}%
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className={styles.total}>
            <td colSpan={4}>합계</td>
            <td className={styles.num}>{totalThb.toFixed(2)} THB</td>
            <td className={styles.num}>100%</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
