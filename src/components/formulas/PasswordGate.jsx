import { useState, useContext } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import styles from './PasswordGate.module.css'

export default function PasswordGate({ onAuthed }) {
  const { hasPassword, authenticate, setPassword, showToast } = useContext(AppContext)
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    if (!pw) { setError('비밀번호를 입력해 주세요.'); return }
    setLoading(true)
    const ok = await authenticate(pw)
    setLoading(false)
    if (ok) {
      onAuthed?.()
    } else {
      setError('비밀번호가 올바르지 않습니다.')
      setPw('')
    }
  }

  async function handleSetPassword(e) {
    e.preventDefault()
    if (!pw) { setError('비밀번호를 입력해 주세요.'); return }
    if (pw.length < 4) { setError('비밀번호는 4자 이상이어야 합니다.'); return }
    if (pw !== pw2) { setError('비밀번호가 일치하지 않습니다.'); return }
    setLoading(true)
    await setPassword(pw)
    setLoading(false)
    showToast('비밀번호가 설정되었습니다.', 'success')
    onAuthed?.()
  }

  if (!hasPassword) {
    return (
      <div className={styles.wrap}>
        <div className={styles.card}>
          <div className={styles.icon}>🔐</div>
          <h2 className={styles.title}>비밀번호 설정</h2>
          <p className={styles.desc}>잉크 조성을 처음 사용합니다.<br />보호 비밀번호를 설정해 주세요.</p>
          <form onSubmit={handleSetPassword} className={styles.form}>
            <div className="form-field">
              <label className="form-label">비밀번호 *</label>
              <input
                className="form-input"
                type="password"
                value={pw}
                onChange={e => setPw(e.target.value)}
                placeholder="4자 이상"
                autoFocus
              />
            </div>
            <div className="form-field">
              <label className="form-label">비밀번호 확인 *</label>
              <input
                className="form-input"
                type="password"
                value={pw2}
                onChange={e => setPw2(e.target.value)}
                placeholder="동일한 비밀번호 입력"
              />
            </div>
            {error && <span className="form-error">{error}</span>}
            <Button variant="primary" type="submit" disabled={loading} style={{width:'100%'}}>
              {loading ? '설정 중...' : '비밀번호 설정'}
            </Button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.icon}>🔒</div>
        <h2 className={styles.title}>잉크 조성 관리</h2>
        <p className={styles.desc}>조성 데이터를 보호하기 위해 비밀번호를 입력해 주세요.</p>
        <form onSubmit={handleLogin} className={styles.form}>
          <div className="form-field">
            <label className="form-label">비밀번호</label>
            <input
              className="form-input"
              type="password"
              value={pw}
              onChange={e => setPw(e.target.value)}
              placeholder="비밀번호 입력"
              autoFocus
            />
          </div>
          {error && <span className="form-error">{error}</span>}
          <Button variant="primary" type="submit" disabled={loading} style={{width:'100%'}}>
            {loading ? '확인 중...' : '입력'}
          </Button>
        </form>
      </div>
    </div>
  )
}
