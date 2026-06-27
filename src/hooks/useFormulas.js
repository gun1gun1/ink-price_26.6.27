import { useLocalStorage } from './useLocalStorage'
import { FORMULAS_KEY } from '@/constants/storageKeys'
import { generateId } from '@/utils/id'
import { todayIso } from '@/utils/date'

export function useFormulas() {
  const [formulas, setFormulas] = useLocalStorage(FORMULAS_KEY, [])

  function addFormula({ name, ingredients }) {
    const formula = {
      id: generateId('fml'),
      name,
      factory: '태국',
      ingredients,
      updated_at: todayIso(),
    }
    setFormulas(prev => [...prev, formula])
    return formula
  }

  function updateFormula(id, patch) {
    setFormulas(prev =>
      prev.map(f => f.id === id ? { ...f, ...patch, updated_at: todayIso() } : f)
    )
  }

  function deleteFormula(id) {
    setFormulas(prev => prev.filter(f => f.id !== id))
  }

  // 원재료 삭제 시 조성 내 ingredient 제거
  function removeMaterialFromFormulas(materialId) {
    setFormulas(prev =>
      prev.map(f => {
        const filtered = f.ingredients.filter(i => i.material_id !== materialId)
        if (filtered.length === f.ingredients.length) return f
        return { ...f, ingredients: filtered, updated_at: todayIso() }
      })
    )
  }

  function getFormulasReferencingMaterial(materialId) {
    return formulas.filter(f => f.ingredients.some(i => i.material_id === materialId))
  }

  return {
    formulas,
    addFormula,
    updateFormula,
    deleteFormula,
    removeMaterialFromFormulas,
    getFormulasReferencingMaterial,
  }
}
