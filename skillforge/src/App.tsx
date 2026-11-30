import { useCallback, useState } from 'react'
import { StoreProvider } from './ui/store'
import { ExerciseSheet } from './ui/ExerciseSheet'
import { Home } from './screens/Home'
import { Library } from './screens/Library'
import { Skills } from './screens/Skills'
import { Progress } from './screens/Progress'
import { Settings } from './screens/Settings'
import { Workout } from './screens/Workout'

const TABS = [['home', 'Σήμερα'], ['library', 'Ασκήσεις'], ['skills', 'Skills'], ['progress', 'Πρόοδος'], ['settings', 'Ρυθμίσεις']] as const
type Tab = (typeof TABS)[number][0] | 'workout'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [sheet, setSheet] = useState<string | null>(null)
  const close = useCallback(() => setSheet(null), [])
  const go = (t: Tab) => { setTab(t); scrollTo(0, 0) }
  return (
    <StoreProvider openEx={setSheet}>
      {tab === 'home' && <Home startWorkout={() => go('workout')} />}
      {tab === 'library' && <Library />}
      {tab === 'skills' && <Skills />}
      {tab === 'progress' && <Progress />}
      {tab === 'settings' && <Settings />}
      {tab === 'workout' && <Workout onExit={() => go('home')} />}
      {tab !== 'workout' && <nav>{TABS.map(([k, n]) => <button key={k} className={tab === k ? 'on' : ''} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>{n}</button>)}</nav>}
      {sheet && <ExerciseSheet id={sheet} onClose={close} />}
    </StoreProvider>
  )
}
