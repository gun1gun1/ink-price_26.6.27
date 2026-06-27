import styles from './StepIndicator.module.css'

const STEPS = ['조성 선택', '가격 기준일', '환율 확인']

export default function StepIndicator({ current }) {
  return (
    <div className={styles.wrap}>
      {STEPS.map((label, i) => {
        const num = i + 1
        const state = num < current ? 'done' : num === current ? 'active' : 'todo'
        return (
          <div key={num} className={styles.step}>
            <div className={[styles.circle, styles[state]].join(' ')}>
              {state === 'done' ? '✓' : num}
            </div>
            <span className={[styles.label, styles[state]].join(' ')}>{label}</span>
            {i < STEPS.length - 1 && <div className={[styles.line, state === 'done' ? styles.lineDone : ''].join(' ')} />}
          </div>
        )
      })}
    </div>
  )
}
