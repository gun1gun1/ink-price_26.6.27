import * as XLSX from 'xlsx'

const CURRENCIES = ['THB', 'KRW', 'USD', 'EUR', 'JPY']

// ─── 내보내기 ───────────────────────────────────────────────────────────────

export function exportPricesToExcel(materials, priceHistory) {
  const rows = []

  for (const mat of materials) {
    const entries = priceHistory
      .filter(p => p.material_id === mat.id)
      .sort((a, b) => b.effective_date.localeCompare(a.effective_date))

    if (entries.length === 0) {
      rows.push({
        원재료명: mat.name,
        'kg당 단가': '',
        통화: mat.currency,
        유효시작일: '',
      })
    } else {
      for (const e of entries) {
        rows.push({
          원재료명: mat.name,
          'kg당 단가': e.price_per_kg,
          통화: e.currency,
          유효시작일: e.effective_date,
        })
      }
    }
  }

  const ws = XLSX.utils.json_to_sheet(rows)

  // 컬럼 너비
  ws['!cols'] = [
    { wch: 20 }, // 원재료명
    { wch: 14 }, // kg당 단가
    { wch: 8 },  // 통화
    { wch: 14 }, // 유효시작일
  ]

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '원재료 가격')

  const today = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, `원재료가격_${today}.xlsx`)
}

// ─── 서식(빈 템플릿) 다운로드 ────────────────────────────────────────────────

export function downloadTemplate() {
  const sample = [
    { 원재료명: '수지A',    'kg당 단가': 3.5,    통화: 'USD', 유효시작일: '2026-01-01' },
    { 원재료명: '수지A',    'kg당 단가': 3.2,    통화: 'USD', 유효시작일: '2025-07-01' },
    { 원재료명: '안료B',    'kg당 단가': 15000,  통화: 'KRW', 유효시작일: '2026-03-01' },
    { 원재료명: '용제C',    'kg당 단가': 45,     통화: 'THB', 유효시작일: '2026-01-01' },
  ]

  const ws = XLSX.utils.json_to_sheet(sample)
  ws['!cols'] = [{ wch: 20 }, { wch: 14 }, { wch: 8 }, { wch: 14 }]

  // 통화 안내 주석 (셀 코멘트 대신 별도 시트)
  const infoRows = [
    { 항목: '통화 코드', 설명: CURRENCIES.join(' / ') },
    { 항목: '유효시작일 형식', 설명: 'YYYY-MM-DD (예: 2026-01-01)' },
    { 항목: '원재료명', 설명: '동일 이름이면 기존 원재료에 가격이 추가됩니다.' },
    { 항목: '가져오기 결과', 설명: '기존 동일 날짜 항목은 덮어쓰지 않고 새로 추가됩니다.' },
  ]
  const wsInfo = XLSX.utils.json_to_sheet(infoRows)
  wsInfo['!cols'] = [{ wch: 20 }, { wch: 60 }]

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '원재료 가격')
  XLSX.utils.book_append_sheet(wb, wsInfo, '작성 안내')
  XLSX.writeFile(wb, '원재료가격_서식.xlsx')
}

// ─── 가져오기 ────────────────────────────────────────────────────────────────

/**
 * @returns {{ rows: ParsedRow[], errors: string[] }}
 * ParsedRow: { name, price_per_kg, currency, effective_date }
 */
export function parsePriceExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const raw = XLSX.utils.sheet_to_json(ws, { defval: '' })

        const rows = []
        const errors = []

        raw.forEach((r, i) => {
          const rowNum = i + 2 // 헤더 포함 1-indexed
          const name = String(r['원재료명'] ?? '').trim()
          const priceRaw = r['kg당 단가']
          const currency = String(r['통화'] ?? '').trim().toUpperCase()
          const dateRaw = r['유효시작일']

          if (!name) { errors.push(`${rowNum}행: 원재료명 없음`); return }

          const price = Number(priceRaw)
          if (!priceRaw && priceRaw !== 0) { errors.push(`${rowNum}행 [${name}]: 단가 없음`); return }
          if (isNaN(price) || price <= 0) { errors.push(`${rowNum}행 [${name}]: 단가가 유효하지 않음 (${priceRaw})`); return }

          if (!CURRENCIES.includes(currency)) {
            errors.push(`${rowNum}행 [${name}]: 통화 코드 오류 (${currency}). 허용: ${CURRENCIES.join(',')}`)
            return
          }

          // 날짜 처리: Excel 숫자 시리얼 또는 문자열
          let effectiveDate = ''
          if (typeof dateRaw === 'number') {
            const d = XLSX.SSF.parse_date_code(dateRaw)
            effectiveDate = `${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`
          } else {
            effectiveDate = String(dateRaw).trim()
          }

          if (!effectiveDate || !/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate)) {
            errors.push(`${rowNum}행 [${name}]: 날짜 형식 오류 (${effectiveDate}). YYYY-MM-DD 형식 필요`)
            return
          }

          rows.push({ name, price_per_kg: price, currency, effective_date: effectiveDate })
        })

        resolve({ rows, errors })
      } catch (err) {
        reject(new Error(`Excel 파싱 실패: ${err.message}`))
      }
    }
    reader.onerror = () => reject(new Error('파일 읽기 실패'))
    reader.readAsArrayBuffer(file)
  })
}
