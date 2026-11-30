export type Metric = 'reps' | 'hold'
export type Category = 'pull' | 'push' | 'core' | 'legs' | 'flag' | 'planche' | 'warmup'

export interface Video { id: string; title: string }

export interface Exercise {
  id: string
  name: string
  category: Category
  metric: Metric
  perSide?: boolean
  equipment: string
  muscles: string
  setup: string[]
  steps: string[]
  breathing?: string
  mistakes: string[]
  easier?: string
  harder?: string
  safety?: string
  videos: Video[]
  /** Used for a YouTube search when there is no hand-picked video. */
  query: string
}
