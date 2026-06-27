import { useContext } from 'react'
import { AppContext } from '@/App'
import styles from './NavBar.module.css'

const NAV_ITEMS = [
  { view: 'home',      label: '홈',            icon: '🏠' },
  { view: 'materials', label: '원재료 관리',    icon: '🧪' },
  { view: 'formulas',  label: '잉크 조성',      icon: '🔬' },
  { view: 'calculate', label: '단가 계산',       icon: '🧮' },
  { view: 'history',   label: '계산 이력',       icon: '📋' },
  { view: 'settings',  label: '설정',            icon: '⚙️' },
]

export default function NavBar() {
  const { currentView, navigateTo } = useContext(AppContext)

  return (
    <nav className={styles.nav} aria-label="주 메뉴">
      <div className={styles.logo}>
        <span className={styles.logoIcon}>🖨️</span>
        <span className={styles.logoText}>잉크 단가</span>
      </div>
      <ul className={styles.list}>
        {NAV_ITEMS.map(({ view, label, icon }) => (
          <li key={view}>
            <button
              className={[styles.item, currentView === view ? styles.active : ''].join(' ')}
              onClick={() => navigateTo(view)}
              aria-current={currentView === view ? 'page' : undefined}
            >
              <span className={styles.itemIcon}>{icon}</span>
              <span className={styles.itemLabel}>{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
