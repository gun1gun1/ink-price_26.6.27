import { useState, useContext, useRef } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import styles from './SettingsView.module.css'
import * as storageKeys from '@/constants/storageKeys'

const ALL_KEYS = [
  storageKeys.MATERIALS_KEY,
  storageKeys.PRICE_HISTORY_KEY,
  storageKeys.FORMULAS_KEY,
  storageKeys.RESULTS_KEY,
  storageKeys.FX_CACHE_KEY,
  storageKeys.SETTINGS_KEY,
]

export default function SettingsView() {
  const { hasPassword, changePassword, logout, showToast } = useContext(AppContext)

  // 비밀번호 변경
  const [oldPw, setOldPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [newPw2, setNewPw2] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwLoading, setPwLoading] = useState(false)

  // 초기화 확인
  const [resetOpen, setResetOpen] = useState(false)

  const fileRef = useRef(null)

  async function handleChangePassword(e) {
    e.preventDefault()
    if (!oldPw) { setPwError('현재 비밀번호를 입력해 주세요.'); return }
    if (!newPw) { setPwError('새 비밀번호를 입력해 주세요.'); return }
    if (newPw.length < 4) { setPwError('새 비밀번호는 4자 이상이어야 합니다.'); return }
    if (newPw !== newPw2) { setPwError('새 비밀번호가 일치하지 않습니다.'); return }
    setPwLoading(true)
    const ok = await changePassword(oldPw, newPw)
    setPwLoading(false)
    if (ok) {
      showToast('비밀번호가 변경되었습니다.', 'success')
      setOldPw(''); setNewPw(''); setNewPw2(''); setPwError('')
    } else {
      setPwError('현재 비밀번호가 올바르지 않습니다.')
    }
  }

  function handleExport() {
    const data = {}
    for (const key of ALL_KEYS) {
      try { data[key] = JSON.parse(localStorage.getItem(key)) } catch { data[key] = null }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const today = new Date().toISOString().slice(0, 10)
    a.href = url
    a.download = `ink-price-backup-${today}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showToast('데이터가 내보내기 완료됐습니다.', 'success')
  }

  function handleImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        // 필수 키 검증
        const required = [storageKeys.MATERIALS_KEY, storageKeys.FORMULAS_KEY]
        for (const k of required) {
          if (!(k in data)) throw new Error(`필수 키 없음: ${k}`)
        }
        for (const key of ALL_KEYS) {
          if (key in data) {
            try { localStorage.setItem(key, JSON.stringify(data[key])) } catch {}
          }
        }
        showToast('데이터를 불러왔습니다. 페이지를 새로고침합니다.', 'success')
        setTimeout(() => window.location.reload(), 1500)
      } catch (err) {
        showToast(`불러오기 실패: ${err.message}`, 'error')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function handleReset() {
    for (const key of ALL_KEYS) {
      localStorage.removeItem(key)
    }
    sessionStorage.removeItem(storageKeys.SESSION_AUTH_KEY)
    logout()
    showToast('모든 데이터가 초기화됐습니다. 페이지를 새로고침합니다.', 'info')
    setTimeout(() => window.location.reload(), 1500)
    setResetOpen(false)
  }

  return (
    <div className={styles.page}>
      <h1 className="section-title">설정</h1>

      {/* 비밀번호 변경 */}
      {hasPassword && (
        <section className="card">
          <h2 className={styles.sectionTitle}>🔒 비밀번호 변경</h2>
          <form onSubmit={handleChangePassword} className={styles.pwForm}>
            <div className="form-field">
              <label className="form-label">현재 비밀번호</label>
              <input className="form-input" type="password" value={oldPw} onChange={e => setOldPw(e.target.value)} style={{maxWidth:280}} />
            </div>
            <div className="form-field">
              <label className="form-label">새 비밀번호</label>
              <input className="form-input" type="password" value={newPw} onChange={e => setNewPw(e.target.value)} style={{maxWidth:280}} />
            </div>
            <div className="form-field">
              <label className="form-label">새 비밀번호 확인</label>
              <input className="form-input" type="password" value={newPw2} onChange={e => setNewPw2(e.target.value)} style={{maxWidth:280}} />
            </div>
            {pwError && <span className="form-error">{pwError}</span>}
            <Button variant="primary" type="submit" disabled={pwLoading}>
              {pwLoading ? '변경 중...' : '비밀번호 변경'}
            </Button>
          </form>
        </section>
      )}

      {/* 데이터 관리 */}
      <section className="card">
        <h2 className={styles.sectionTitle}>💾 데이터 관리</h2>
        <div className={styles.dataActions}>
          <div className={styles.dataItem}>
            <div>
              <strong>데이터 내보내기</strong>
              <p>모든 데이터를 JSON 파일로 저장합니다.</p>
            </div>
            <Button variant="primary" onClick={handleExport}>내보내기 (JSON)</Button>
          </div>
          <hr className="divider" />
          <div className={styles.dataItem}>
            <div>
              <strong>데이터 불러오기</strong>
              <p>JSON 백업 파일을 선택하면 현재 데이터에 덮어씁니다.</p>
            </div>
            <div>
              <input ref={fileRef} type="file" accept=".json" onChange={handleImport} style={{display:'none'}} />
              <Button variant="ghost" onClick={() => fileRef.current?.click()}>파일 선택</Button>
            </div>
          </div>
        </div>
      </section>

      {/* 전체 초기화 */}
      <section className="card">
        <h2 className={styles.sectionTitle} style={{color:'var(--color-danger)'}}>⚠️ 전체 초기화</h2>
        <p className={styles.resetDesc}>
          원재료, 조성, 계산 이력 등 모든 데이터가 영구적으로 삭제됩니다.<br />
          초기화 전에 반드시 데이터를 내보내 백업하세요.
        </p>
        <Button variant="danger" onClick={() => setResetOpen(true)}>전체 초기화</Button>
      </section>

      <ConfirmDialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="전체 초기화"
        description="모든 데이터(원재료, 조성, 이력, 설정)가 영구 삭제됩니다. 계속하려면 아래에 '초기화'를 입력해 주세요."
        confirmLabel="초기화 실행"
        variant="danger"
        requireTyping="초기화"
      />
    </div>
  )
}
