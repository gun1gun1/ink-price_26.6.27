import styles from './CostHighlight.module.css'

const CURRENCY_SYMBOLS = { THB: '฿', KRW: '₩', USD: '$' }

export default function CostHighlight({ cost_thb, cost_krw, cost_usd }) {
  return (
    <div className={styles.grid}>
      <CostCard currency="THB" symbol={CURRENCY_SYMBOLS.THB} value={cost_thb} primary />
      <CostCard currency="KRW" symbol={CURRENCY_SYMBOLS.KRW} value={cost_krw} />
      <CostCard currency="USD" symbol={CURRENCY_SYMBOLS.USD} value={cost_usd} />
    </div>
  )
}

function CostCard({ currency, symbol, value, primary = false }) {
  return (
    <div className={[styles.card, primary ? styles.primary : ''].join(' ')}>
      <span className={styles.currency}>{currency}</span>
      <span className={styles.value}>{symbol}{value != null ? value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}</span>
      <span className={styles.unit}>/ kg</span>
    </div>
  )
}
