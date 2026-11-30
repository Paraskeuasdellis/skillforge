import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { loadState, saveState, type AppState } from '../logic/state'

type Update = (fn: (s: AppState) => AppState) => void
const Ctx = createContext<{ state: AppState; update: Update; openEx: (id: string) => void } | null>(null)

export function StoreProvider({ children, openEx }: { children: ReactNode; openEx: (id: string) => void }) {
  const [state, setState] = useState(loadState)
  const [failed, setFailed] = useState(false)
  useEffect(() => { setFailed(!saveState(state)) }, [state])
  // Ask the browser not to evict our data under storage pressure.
  useEffect(() => { navigator.storage?.persist?.().catch(() => {}) }, [])
  return (
    <Ctx.Provider value={{ state, update: (fn) => setState(fn), openEx }}>
      {failed && <div className="warn" role="alert">Η αποθήκευση απέτυχε. Κατέβασε αντίγραφο ασφαλείας από τις Ρυθμίσεις.</div>}
      {children}
    </Ctx.Provider>
  )
}
export const useStore = () => useContext(Ctx)!
