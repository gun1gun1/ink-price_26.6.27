import { useContext } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import styles from './HistoryView.module.css'

export default function HistoryView() {
  const { getSortedResults, navigateTo } = useContext(AppContext)
  const results = getSortedResults()

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className="section-title" style={{margin:0}}>계산 이력</h1>
        <Button variant="primary" onClick={() => navigateTo('calculate')}>+ 새 계산</Button>
      </div>

      {results.length === 0 ? (
        <EmptyState
          icon="📋"
          title="계산 이력이 없습니다"
          description="단가 계산을 진행하면 결과가 여기에 저장됩니다."
          action={<Button variant="primary" onClick={() => navigateTo('calculate')}>계산 시작</Button>}
        />
      ) : (
        <div className="card" style={{padding:0, overflow:'hidden'}}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>잉크 조성</th>
                <th>계산일</th>
                <th>THB / kg</th>
                <th>KRW / kg</th>
                <th>USD / kg</th>
                <th>환율 기준일</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {results.map(r => (
                <tr key={r.id} className={styles.row} onClick={() => navigateTo('result', { id: r.id })}>
                  <td className={styles.name}>{r.formula_snapshot?.name ?? '—'}</td>
                  <td className={styles.date}>{r.calc_date}</td>
                  <td className={styles.cost}>฿{r.cost_thb?.toFixed(2)}</td>
                  <td className={styles.cost}>₩{r.cost_krw?.toLocaleString()}</td>
                  <td className={styles.cost}>${r.cost_usd?.toFixed(2)}</td>
                  <td className={styles.date}>{r.rate_date ?? '직접입력'}</td>
                  <td><Button variant="ghost" size="sm" onClick={e => { e.stopPropagation(); navigateTo('result', { id: r.id }) }}>조회</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
