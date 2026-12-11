import { useEffect, useLayoutEffect, useReducer, useRef } from 'react'

const STEP_MS = 4200
type State = {
  shown: number
  mode: 'ready' | 'playing' | 'paused'
  subtracted: boolean
  fullRes: boolean
  focusReplay: boolean
}
const initial: State = { shown: 1, mode: 'ready', subtracted: false, fullRes: false, focusReplay: false }
type Action = 'tick' | 'next' | 'all' | 'primary' | 'subtract' | 'resolution'

export function useCasePlayback(count: number) {
  const [state, dispatch] = useReducer((s: State, action: Action): State => {
    switch (action) {
      case 'tick':
        return s.mode === 'playing' ? { ...s, shown: Math.min(s.shown + 1, count) } : s
      case 'next':
        return { ...s, shown: Math.min(s.shown + 1, count), mode: 'paused', focusReplay: s.shown + 1 === count }
      case 'all':
        return { ...s, shown: count, mode: 'paused', focusReplay: true }
      case 'primary':
        return s.shown === count ? initial : { ...s, mode: s.mode === 'playing' ? 'paused' : 'playing' }
      case 'subtract':
        return { ...s, mode: 'paused', subtracted: !s.subtracted }
      case 'resolution':
        return { ...s, fullRes: !s.fullRes }
    }
  }, initial)
  const { shown, mode, focusReplay } = state
  const primaryControl = useRef<HTMLButtonElement>(null)
  const finished = shown >= count
  const playing = mode === 'playing' && !finished

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => dispatch('tick'), STEP_MS)
    return () => window.clearTimeout(timer)
  }, [playing, shown])

  useLayoutEffect(() => {
    if (finished && focusReplay) primaryControl.current?.focus({ preventScroll: true })
  }, [finished, focusReplay])

  return { ...state, dispatch, finished, playing, primaryControl }
}
