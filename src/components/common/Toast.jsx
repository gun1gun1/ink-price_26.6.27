import styles from './Toast.module.css'

export default function Toast({ toasts, onDismiss }) {
  if (!toasts.length) return null
  return (
    <div className={styles.container} aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={[styles.toast, styles[t.type]].join(' ')} role="alert">
          <span className={styles.msg}>{t.message}</span>
          <button className={styles.close} onClick={() => onDismiss(t.id)} aria-label="닫기">✕</button>
        </div>
      ))}
    </div>
  )
}
