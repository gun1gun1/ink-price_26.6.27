import { useContext } from 'react'
import { useState } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import Modal from '@/components/common/Modal'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import PasswordGate from '@/components/formulas/PasswordGate'
import FormulaList from '@/components/formulas/FormulaList'
import FormulaForm from '@/components/formulas/FormulaForm'
import styles from './FormulasView.module.css'

export default function FormulasView() {
  const { isFormulaAuthed, addFormula, updateFormula, deleteFormula, showToast } = useContext(AppContext)

  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  if (!isFormulaAuthed) {
    return <PasswordGate />
  }

  function handleAdd(data) {
    addFormula(data)
    showToast('잉크 조성이 추가되었습니다.', 'success')
    setAddOpen(false)
  }

  function handleEdit(data) {
    updateFormula(editTarget.id, data)
    showToast('잉크 조성이 수정되었습니다.', 'success')
    setEditTarget(null)
  }

  function handleDeleteConfirm() {
    deleteFormula(deleteTarget.id)
    showToast(`"${deleteTarget.name}" 조성이 삭제되었습니다.`, 'info')
    setDeleteTarget(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className="section-title" style={{margin:0}}>잉크 조성 관리</h1>
        <Button variant="primary" onClick={() => setAddOpen(true)}>+ 조성 추가</Button>
      </div>

      <div className="card">
        <FormulaList onEdit={setEditTarget} onDelete={setDeleteTarget} />
      </div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="잉크 조성 추가" size="lg">
        <FormulaForm onSubmit={handleAdd} onCancel={() => setAddOpen(false)} />
      </Modal>

      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="잉크 조성 수정" size="lg">
        {editTarget && (
          <FormulaForm initial={editTarget} onSubmit={handleEdit} onCancel={() => setEditTarget(null)} />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="잉크 조성 삭제"
        description={`"${deleteTarget?.name}" 조성을 삭제하시겠습니까? 이 조성의 계산 이력은 그대로 유지됩니다.`}
        confirmLabel="삭제"
        variant="danger"
      />
    </div>
  )
}
