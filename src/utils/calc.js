/**
 * fxRates: { USD, KRW, EUR, JPY } — 1 THB = x 단위 (e.g. USD: 0.028 means 1THB = 0.028 USD)
 * priceMap: Map<material_id, { price_per_kg, currency }>
 */
export function calcInkCost({ formula, priceMap, fxRates }) {
  const total = formula.ingredients.reduce((s, i) => s + (Number(i.ratio_pct) || 0), 0)
  if (Math.round(total * 100) !== 10000) {
    throw new Error('RATIO_MISMATCH')
  }

  const breakdown = formula.ingredients.map(({ material_id, ratio_pct }) => {
    const priceEntry = priceMap.get(material_id)
    if (!priceEntry) throw new Error(`MISSING_PRICE:${material_id}`)

    const { price_per_kg, currency, name } = priceEntry
    const price_thb = toThb(price_per_kg, currency, fxRates)
    const contribution = (ratio_pct / 100) * price_thb

    return { material_id, name, ratio_pct, price_per_kg, currency, price_thb, contribution }
  })

  const cost_thb = breakdown.reduce((s, b) => s + b.contribution, 0)
  const cost_krw = cost_thb * (fxRates.KRW ?? 0)
  const cost_usd = cost_thb * (fxRates.USD ?? 0)

  return {
    cost_thb: round2(cost_thb),
    cost_krw: round2(cost_krw),
    cost_usd: round2(cost_usd),
    breakdown: breakdown.map(b => ({ ...b, contribution: round2(b.contribution), price_thb: round2(b.price_thb) })),
  }
}

function toThb(price, currency, fxRates) {
  if (currency === 'THB') return price
  const rate = fxRates[currency]
  if (!rate) throw new Error(`MISSING_RATE:${currency}`)
  // fxRates: 1 THB = rate CURRENCY  →  1 CURRENCY = 1/rate THB
  return price / rate
}

function round2(n) {
  return Math.round(n * 100) / 100
}
