import { chapters, numberLabel } from '../scene/state'
import { SpeedControl, type Playback } from './SpeedControl'

interface Props {
  active: number
  reduced: boolean
  playing: boolean
  toggle: () => void
  replay: () => void
  playback: Playback
  go: (index: number) => void
}

export function Controls({ active, reduced, playing, toggle, replay, playback, go }: Props) {
  return (
    <>
      <header className="topbar ui">
        <button className="brand" aria-label="Rehan Shaikh home" onClick={() => go(0)}>
          <svg viewBox="0 0 32 24" width="32" height="24" aria-hidden>
            <path fill="currentColor" fillRule="evenodd" d="M0 0h22l10 10v4L22 24H0V0Zm8 6v12h11l6-6-6-6H8Z" />
          </svg>
          <span>Rehan Shaikh</span>
        </button>
        <span className="counter" aria-label={`Chapter ${active} of ${chapters.length - 1}`}>
          {numberLabel(active)} <span>{numberLabel(chapters.length - 1)}</span>
        </span>
        <button className="ghost replay" onClick={replay}
          title={reduced ? 'Play the intro once and return to reduced motion' : 'Replay the intro'}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <path d="M2.5 6a5.8 5.8 0 1 1 0 4M2 1.5V6h4.5" />
          </svg>
          Replay
        </button>
        <SpeedControl {...playback} />
        <button onClick={toggle} aria-pressed={!reduced} className="motion ghost">
          Motion <span>{reduced ? 'Reduced' : 'Full'}</span>
        </button>
      </header>
      {!playing && <nav className="rail ui" aria-label="Chapters">
        {chapters.map(([id, name], i) =>
          <button key={id} aria-current={active === i ? 'location' : undefined}
            aria-label={`${numberLabel(i)} ${name}`} title={name} onClick={() => go(i)}>
            <span>{numberLabel(i)}</span>
          </button>)}
      </nav>}
    </>
  )
}
