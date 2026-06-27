import { useState } from 'react'
import Modal from './Modal'
import Button from './Button'
import styles from './ConfirmDialog.module.css'

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = '확인',
  cancelLabel = '취소',
  variant = 'danger',
  requireTyping = null,
}) {
  const [typed, setTyped] = useState('')

  function handleConfirm() {
    if (requireTyping && typed !== requireTyping) return
    onConfirm()
    setTyped('')
  }

  function handleClose() {
    setTyped('')
    onClose()
  }

  const canConfirm = requireTyping ? typed === requireTyping : true

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} size="sm">
      <div className={styles.wrap}>
        {description && <p className={styles.desc}>{description}</p>}
        {requireTyping && (
          <div className="form-field">
            <label className="form-label">
              확인을 위해 <strong>{requireTyping}</strong>을 입력해 주세요.
            </label>
            <input
              className="form-input"
              value={typed}
              onChange={e => setTyped(e.target.value)}
              placeholder={requireTyping}
              autoFocus
            />
          </div>
        )}
        <div className={styles.actions}>
          <Button variant="ghost" onClick={handleClose}>{cancelLabel}</Button>
          <Button variant={variant} onClick={handleConfirm} disabled={!canConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
