import styles from './RatioBar.module.css'

export default function RatioBar({ ingredients }) {
  const total = ingredients.reduce((sum, i) => sum + (Number(i.ratio_pct) || 0), 0)
  const rounded = Math.round(total * 100) / 100

  let variant = 'under'
  if (rounded === 100) variant = 'ok'
  else if (rounded > 100) variant = 'over'

  return (
    <div className={styles.wrap}>
      <div className={styles.barWrap}>
        <div
          className={[styles.bar, styles[variant]].join(' ')}
          style={{ width: `${Math.min(rounded, 100)}%` }}
        />
      </div>
      <span className={[styles.label, styles[variant]].join(' ')}>
        비율 합계: <strong>{rounded}%</strong>
        {variant === 'ok' && ' ✓'}
        {variant === 'over' && ' ✗ (100% 초과)'}
        {variant === 'under' && rounded > 0 && ` (${(100 - rounded).toFixed(2)}% 부족)`}
        {variant === 'under' && rounded === 0 && ' (원재료를 추가해 주세요)'}
      </span>
    </div>
  )
}
