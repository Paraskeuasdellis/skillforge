import { useCallback, useState } from 'react'
import { StoreProvider, useStore } from './ui/store'
import { ExerciseSheet } from './ui/ExerciseSheet'
import { Welcome } from './screens/Welcome'
import { Home } from './screens/Home'
import { Learn } from './screens/Learn'
import { Progress } from './screens/Progress'
import { Settings } from './screens/Settings'
import { Workout } from './screens/Workout'

const TABS = [['home', 'Σήμερα'], ['learn', 'Μάθε'], ['progress', 'Η πορεία μου']] as const
type Screen = (typeof TABS)[number][0] | 'workout' | 'settings'

function Screens() {
  const { state } = useStore()
  const [screen, setScreen] = useState<Screen>('home')
  const [topic, setTopic] = useState<string | null>(null)
  const go = (s: Screen) => { setScreen(s); scrollTo(0, 0) }
  if (!state.onboarded) return <Welcome />
  const bar = screen !== 'workout'
  return (
    <>
      {screen === 'home' && <Home startWorkout={() => go('workout')} openGuide={() => { setTopic('start'); go('learn') }} openSettings={() => go('settings')} />}
      {screen === 'learn' && <Learn topic={topic} setTopic={setTopic} />}
      {screen === 'progress' && <Progress />}
      {screen === 'settings' && <Settings onBack={() => go('home')} />}
      {screen === 'workout' && <Workout onExit={() => go('home')} />}
      {bar && <nav>{TABS.map(([k, n]) => <button key={k} className={screen === k ? 'on' : ''} aria-current={screen === k ? 'page' : undefined} onClick={() => { if (k === 'learn') setTopic(null); go(k) }}>{n}</button>)}</nav>}
    </>
  )
}

export default function App() {
  const [sheet, setSheet] = useState<string | null>(null)
  const close = useCallback(() => setSheet(null), [])
  return (
    <StoreProvider openEx={setSheet}>
      <Screens />
      {sheet && <ExerciseSheet id={sheet} onClose={close} />}
    </StoreProvider>
  )
}
