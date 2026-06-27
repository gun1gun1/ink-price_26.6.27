import { createContext, useState, useCallback, useRef } from 'react'
import AppShell from '@/components/layout/AppShell'
import Toast from '@/components/common/Toast'
import HomeView from '@/views/HomeView'
import MaterialsView from '@/views/MaterialsView'
import FormulasView from '@/views/FormulasView'
import CalculateView from '@/views/CalculateView'
import ResultView from '@/views/ResultView'
import HistoryView from '@/views/HistoryView'
import SettingsView from '@/views/SettingsView'
import { useMaterials } from '@/hooks/useMaterials'
import { useFormulas } from '@/hooks/useFormulas'
import { useResults } from '@/hooks/useResults'
import { useAuth } from '@/hooks/useAuth'
import { useFxRate } from '@/hooks/useFxRate'

export const AppContext = createContext(null)

const VIEWS = {
  home:      HomeView,
  materials: MaterialsView,
  formulas:  FormulasView,
  calculate: CalculateView,
  result:    ResultView,
  history:   HistoryView,
  settings:  SettingsView,
}

export default function App() {
  const [currentView, setCurrentView] = useState('home')
  const [viewParams, setViewParams] = useState({})
  const [toasts, setToasts] = useState([])
  const toastIdRef = useRef(0)

  const navigateTo = useCallback((view, params = {}) => {
    setCurrentView(view)
    setViewParams(params)
  }, [])

  const showToast = useCallback((message, type = 'info') => {
    const id = ++toastIdRef.current
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const materialsHook = useMaterials()
  const formulasHook = useFormulas()
  const resultsHook = useResults()
  const authHook = useAuth()
  const fxRateHook = useFxRate()

  const ViewComponent = VIEWS[currentView] ?? HomeView

  const ctx = {
    currentView,
    navigateTo,
    viewParams,
    showToast,
    ...materialsHook,
    ...formulasHook,
    ...resultsHook,
    ...authHook,
    ...fxRateHook,
  }

  return (
    <AppContext.Provider value={ctx}>
      <AppShell>
        <ViewComponent />
      </AppShell>
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </AppContext.Provider>
  )
}
