import { useState, useContext } from 'react'
import { AppContext } from '@/App'
import Button from '@/components/common/Button'
import Modal from '@/components/common/Modal'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import MaterialList from '@/components/materials/MaterialList'
import MaterialForm from '@/components/materials/MaterialForm'
import PriceHistoryPanel from '@/components/materials/PriceHistoryPanel'
import ExcelImportModal from '@/components/materials/ExcelImportModal'
import { exportPricesToExcel } from '@/utils/excel'
import styles from './MaterialsView.module.css'

export default function MaterialsView() {
  const { addMaterial, updateMaterial, deleteMaterial, materials, priceHistory, getFormulasReferencingMaterial, removeMaterialFromFormulas, showToast } = useContext(AppContext)

  const [selectedId, setSelectedId] = useState(null)
  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteWarn, setDeleteWarn] = useState([])
  const [excelImportOpen, setExcelImportOpen] = useState(false)

  function handleExportExcel() {
    if (materials.length === 0) { showToast('내보낼 원재료가 없습니다.', 'warning'); return }
    exportPricesToExcel(materials, priceHistory)
    showToast('Excel 파일이 다운로드됩니다.', 'success')
  }

  const selectedMaterial = materials.find(m => m.id === selectedId) ?? null

  function handleAdd(data) {
    addMaterial(data)
    showToast('원재료가 추가되었습니다.', 'success')
    setAddOpen(false)
  }

  function handleEdit(data) {
    updateMaterial(editTarget.id, data)
    showToast('원재료가 수정되었습니다.', 'success')
    setEditTarget(null)
  }

  function handleDeleteRequest(mat) {
    const refs = getFormulasReferencingMaterial(mat.id)
    setDeleteWarn(refs.map(f => f.name))
    setDeleteTarget(mat)
  }

  function handleDeleteConfirm() {
    removeMaterialFromFormulas(deleteTarget.id)
    deleteMaterial(deleteTarget.id)
    if (selectedId === deleteTarget.id) setSelectedId(null)
    showToast(`"${deleteTarget.name}" 원재료가 삭제되었습니다.`, 'info')
    setDeleteTarget(null)
    setDeleteWarn([])
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className="section-title" style={{margin:0}}>원재료 관리</h1>
        <div className={styles.headerActions}>
          <Button variant="ghost" onClick={() => setExcelImportOpen(true)}>📥 Excel 가져오기</Button>
          <Button variant="ghost" onClick={handleExportExcel}>📤 Excel 내보내기</Button>
          <Button variant="primary" onClick={() => setAddOpen(true)}>+ 원재료 추가</Button>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.listPane}>
          <MaterialList
            selectedId={selectedId}
            onSelect={setSelectedId}
            onEdit={setEditTarget}
            onDelete={handleDeleteRequest}
          />
        </div>

        {selectedMaterial && (
          <div className={styles.panelPane}>
            <div className="card" style={{height:'100%'}}>
              <PriceHistoryPanel material={selectedMaterial} />
            </div>
          </div>
        )}
      </div>

      {/* 추가 모달 */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="원재료 추가">
        <MaterialForm onSubmit={handleAdd} onCancel={() => setAddOpen(false)} />
      </Modal>

      {/* 수정 모달 */}
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="원재료 수정">
        {editTarget && (
          <MaterialForm initial={editTarget} onSubmit={handleEdit} onCancel={() => setEditTarget(null)} />
        )}
      </Modal>

      {/* Excel 가져오기 */}
      <ExcelImportModal isOpen={excelImportOpen} onClose={() => setExcelImportOpen(false)} />

      {/* 삭제 확인 */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => { setDeleteTarget(null); setDeleteWarn([]) }}
        onConfirm={handleDeleteConfirm}
        title="원재료 삭제"
        description={
          deleteWarn.length > 0
            ? `다음 조성에서 사용 중입니다: ${deleteWarn.join(', ')}. 삭제하면 해당 조성에서 이 재료가 제거됩니다.`
            : `"${deleteTarget?.name}" 원재료를 삭제하시겠습니까?`
        }
        confirmLabel="삭제"
        variant="danger"
      />
    </div>
  )
}
