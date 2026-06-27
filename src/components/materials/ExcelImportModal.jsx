import { useState, useRef, useContext } from 'react'
import { AppContext } from '@/App'
import Modal from '@/components/common/Modal'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import { parsePriceExcel, downloadTemplate } from '@/utils/excel'
import { generateId } from '@/utils/id'
import styles from './ExcelImportModal.module.css'

export default function ExcelImportModal({ isOpen, onClose }) {
  const { materials, addMaterial, addPriceEntry, showToast } = useContext(AppContext)

  const [step, setStep] = useState('idle') // idle | preview | done
  const [parsedRows, setParsedRows] = useState([])
  const [parseErrors, setParseErrors] = useState([])
  const [importing, setImporting] = useState(false)
  const [importSummary, setImportSummary] = useState(null)
  const fileRef = useRef(null)

  function reset() {
    setStep('idle')
    setParsedRows([])
    setParseErrors([])
    setImportSummary(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const { rows, errors } = await parsePriceExcel(file)
      setParsedRows(rows)
      setParseErrors(errors)
      setStep('preview')
    } catch (err) {
      showToast(err.message, 'error')
    }
    e.target.value = ''
  }

  async function handleImport() {
    setImporting(true)

    // 원재료명 → id 매핑 (기존 + 신규 생성)
    const matMap = new Map(materials.map(m => [m.name, m]))
    let newMaterials = 0
    let addedPrices = 0

    for (const row of parsedRows) {
      if (!matMap.has(row.name)) {
        // 새 원재료 생성 (기준 통화 = 가져오기 통화)
        const mat = addMaterial({ name: row.name, currency: row.currency })
        matMap.set(row.name, mat)
        newMaterials++
      }
      const mat = matMap.get(row.name)
      addPriceEntry({
        material_id: mat.id,
        price_per_kg: row.price_per_kg,
        currency: row.currency,
        effective_date: row.effective_date,
      })
      addedPrices++
    }

    setImportSummary({ newMaterials, addedPrices })
    setImporting(false)
    setStep('done')
    showToast(`가격 ${addedPrices}건 가져오기 완료`, 'success')
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Excel 가져오기" size="lg">
      {step === 'idle' && (
        <div className={styles.idle}>
          <div className={styles.infoBox}>
            <strong>Excel 파일 형식</strong>
            <table className={styles.formatTable}>
              <thead>
                <tr><th>열</th><th>내용</th><th>예시</th></tr>
              </thead>
              <tbody>
                <tr><td>원재료명</td><td>원재료 이름 (기존 이름과 일치 시 자동 연결)</td><td>수지A</td></tr>
                <tr><td>kg당 단가</td><td>숫자</td><td>3.5</td></tr>
                <tr><td>통화</td><td>THB / KRW / USD / EUR / JPY</td><td>USD</td></tr>
                <tr><td>유효시작일</td><td>YYYY-MM-DD</td><td>2026-01-01</td></tr>
              </tbody>
            </table>
          </div>
          <div className={styles.idleActions}>
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} style={{display:'none'}} />
            <Button variant="ghost" size="sm" onClick={downloadTemplate}>
              📄 서식 파일 다운로드
            </Button>
            <Button variant="primary" onClick={() => fileRef.current?.click()}>
              📂 Excel 파일 선택
            </Button>
          </div>
        </div>
      )}

      {step === 'preview' && (
        <div className={styles.preview}>
          {parseErrors.length > 0 && (
            <div className={styles.errorBox}>
              <strong>⚠️ {parseErrors.length}건 오류 (건너뜀)</strong>
              <ul>
                {parseErrors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          )}

          <div className={styles.previewHeader}>
            <span>
              <Badge variant="success">{parsedRows.length}건</Badge> 가져올 수 있습니다
            </span>
            <Button variant="ghost" size="sm" onClick={reset}>다시 선택</Button>
          </div>

          {parsedRows.length > 0 && (
            <div className={styles.tableWrap}>
              <table className={styles.previewTable}>
                <thead>
                  <tr><th>#</th><th>원재료명</th><th>단가</th><th>통화</th><th>유효시작일</th><th>구분</th></tr>
                </thead>
                <tbody>
                  {parsedRows.map((r, i) => {
                    const exists = materials.some(m => m.name === r.name)
                    return (
                      <tr key={i}>
                        <td className={styles.num}>{i + 1}</td>
                        <td>{r.name}</td>
                        <td className={styles.num}>{r.price_per_kg.toLocaleString()}</td>
                        <td><Badge variant="primary">{r.currency}</Badge></td>
                        <td>{r.effective_date}</td>
                        <td>
                          {exists
                            ? <Badge variant="default">기존</Badge>
                            : <Badge variant="warning">신규 생성</Badge>
                          }
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className={styles.actions}>
            <Button variant="ghost" onClick={handleClose}>취소</Button>
            <Button
              variant="primary"
              onClick={handleImport}
              disabled={parsedRows.length === 0 || importing}
            >
              {importing ? '가져오는 중...' : `${parsedRows.length}건 가져오기`}
            </Button>
          </div>
        </div>
      )}

      {step === 'done' && importSummary && (
        <div className={styles.done}>
          <div className={styles.doneIcon}>✅</div>
          <h3>가져오기 완료</h3>
          <ul className={styles.summaryList}>
            <li>가격 이력 추가: <strong>{importSummary.addedPrices}건</strong></li>
            {importSummary.newMaterials > 0 && (
              <li>신규 원재료 생성: <strong>{importSummary.newMaterials}개</strong></li>
            )}
          </ul>
          <Button variant="primary" onClick={handleClose}>닫기</Button>
        </div>
      )}
    </Modal>
  )
}
