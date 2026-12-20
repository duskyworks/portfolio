import { useState } from 'react'

const speeds = [0.5, 0.75, 1, 1.25, 1.5] as const
const storageKey = 'duskyworks.introSpeed'

function savedSpeed() {
  try {
    const value = Number(localStorage.getItem(storageKey))
    return speeds.find(speed => speed === value) ?? 1
  } catch {
    return 1
  }
}

export function usePlaybackSpeed() {
  const [speed, setSpeed] = useState(savedSpeed)
  function onSpeed(value: number) {
    const next = speeds.find(speed => speed === value)
    if (!next) return
    setSpeed(next)
    try {
      localStorage.setItem(storageKey, String(next))
    } catch {
      // Storage can be disabled. Keep the choice for this visit.
    }
  }
  return { speed, onSpeed }
}

export type Playback = ReturnType<typeof usePlaybackSpeed>

export function SpeedControl({ speed, onSpeed }: Playback) {
  return (
    <label className="speed ghost" title="Intro speed">
      <span>Speed</span>
      <span className="speed-value" aria-hidden>{speed}x</span>
      <select aria-label="Intro speed" value={speed} onChange={event => onSpeed(Number(event.target.value))}>
        {speeds.map(value => <option key={value} value={value}>{value}x</option>)}
      </select>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
        <path d="m2 4 4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
    </label>
  )
}
