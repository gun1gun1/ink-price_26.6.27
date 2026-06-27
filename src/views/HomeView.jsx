import { useContext } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import styles from './HomeView.module.css'

export default function HomeView() {
  const { getRecentResults, navigateTo } = useContext(AppContext)
  const recent = getRecentResults(3)

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroText}>
          <h1 className={styles.heroTitle}>잉크 단가 계산기</h1>
          <p className={styles.heroDesc}>
            원재료 비율과 단가를 입력하면<br />
            잉크 1 kg당 원재료비를 즉시 산출합니다.
          </p>
        </div>
        <Button variant="primary" size="lg" onClick={() => navigateTo('calculate')}>
          🧮 새 계산 시작
        </Button>
      </div>

      <section>
        <h2 className={styles.sectionTitle}>최근 계산 결과</h2>
        {recent.length === 0 ? (
          <EmptyState
            icon="📊"
            title="아직 계산 결과가 없습니다"
            description="단가 계산을 진행하면 여기에 최근 결과가 표시됩니다."
            action={<Button variant="primary" onClick={() => navigateTo('calculate')}>계산 시작</Button>}
          />
        ) : (
          <div className={styles.resultGrid}>
            {recent.map(r => (
              <button
                key={r.id}
                className={styles.resultCard}
                onClick={() => navigateTo('result', { id: r.id })}
              >
                <div className={styles.cardName}>{r.formula_snapshot?.name ?? '—'}</div>
                <div className={styles.cardDate}>{r.calc_date}</div>
                <div className={styles.cardCosts}>
                  <div className={styles.mainCost}>฿{r.cost_thb?.toFixed(2)}</div>
                  <div className={styles.subCosts}>
                    <span>₩{r.cost_krw?.toLocaleString()}</span>
                    <span>${r.cost_usd?.toFixed(2)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className={styles.quickLinks}>
        <h2 className={styles.sectionTitle}>바로가기</h2>
        <div className={styles.linkGrid}>
          {[
            { icon: '🧪', label: '원재료 관리', desc: '원재료 추가 및 가격 이력 관리', view: 'materials' },
            { icon: '🔬', label: '잉크 조성', desc: '조성 비율 설정 및 관리', view: 'formulas' },
            { icon: '📋', label: '계산 이력', desc: '과거 계산 결과 조회', view: 'history' },
            { icon: '⚙️', label: '설정', desc: '데이터 내보내기 및 설정', view: 'settings' },
          ].map(item => (
            <button
              key={item.view}
              className={styles.linkCard}
              onClick={() => navigateTo(item.view)}
            >
              <span className={styles.linkIcon}>{item.icon}</span>
              <div>
                <div className={styles.linkLabel}>{item.label}</div>
                <div className={styles.linkDesc}>{item.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
