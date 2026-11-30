import type { ReactNode } from 'react'
import { EX } from '../data/exercises'
import { PLAIN } from '../data/plain'
import type { Slot } from '../data/program'

export const List = ({ items, ordered }: { items: string[]; ordered?: boolean }) => {
  const Tag = ordered ? 'ol' : 'ul'
  return <Tag className={ordered ? 'steps' : 'bullets'}>{items.map((t) => <li key={t}>{t}</li>)}</Tag>
}

export const More = ({ title, children }: { title: string; children: ReactNode }) => (
  <details className="more"><summary>{title}</summary><div>{children}</div></details>
)

/** "4 σετ, 4–6 επαναλήψεις" written out for a beginner. */
export function doseText(slot: Slot, ex: string, setCount: number): string {
  const info = EX[ex]
  const sets = info.perSide ? setCount / 2 : setCount
  const range = slot.min === slot.max ? `${slot.min}` : `${slot.min}–${slot.max}`
  return `${sets} σετ × ${range} ${info.metric === 'hold' ? 'δευτερόλεπτα' : 'επαναλήψεις'}${info.perSide ? ' σε κάθε πλευρά' : ''}`
}

export const nickOf = (ex: string) => PLAIN[ex].nick
