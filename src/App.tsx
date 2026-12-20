import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useMotionMode } from './motion/gsapSetup'
import { useChapters, useChapterTheme } from './motion/useChapters'
import { DiagonalShutter } from './motion/primitives'
import { Stage } from './scene/Stage'
import { createScene, initialShot, pipeline, type StageControls, type PipelineStep } from './scene/state'
import { usePlaybackSpeed } from './sections/SpeedControl'
import { Controls } from './sections/Controls'
import { IntroCutscene } from './sections/IntroCutscene'
import { Portfolio } from './sections/Portfolio'
import './styles/portfolio.css'

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLElement>(null)
  const stage = useRef<StageControls>(null)
  const [state] = useState(createScene)
  const playback = usePlaybackSpeed()
  const [detail, setDetail] = useState(0)
  const [step, setStep] = useState<PipelineStep>(pipeline[0])
  const [workspace, setWorkspace] = useState(0)
  const [ready, setReady] = useState(false)
  const { motionMode, chooseMotion } = useMotionMode()
  const [run, setRun] = useState(() => motionMode === 'full' ? 1 : 0)
  const [revealed, setRevealed] = useState(false)
  const playing = run > 0
  // A one-off replay leaves the visitor's saved preference intact.
  const reduced = !playing && motionMode === 'reduced'
  const { active, navigate } = useChapters(main, state, reduced, playing)
  useChapterTheme(root, state, active, reduced, playing)
  const finish = useCallback(() => setRun(0), [])
  const onReady = useCallback(() => setReady(true), [])

  useLayoutEffect(() => {
    if (!playing) return
    window.scrollTo(0, 0)
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') finish() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [playing, finish])

  useEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => { history.scrollRestoration = previous }
  }, [])

  function replay() {
    navigate(0, true)
    state.offset = 0
    Object.assign(state.shot, initialShot())
    setRevealed(false)
    setRun(value => value + 1)
  }

  function reduceMotion() {
    finish()
    chooseMotion('reduced')
  }

  function toggle() {
    if (!reduced) return reduceMotion()
    chooseMotion('full')
    replay()
  }

  function go(index: number) {
    if (playing) finish()
    const panel = main.current!.querySelectorAll('section')[index]
    navigate(panel ?? 0)
  }

  return (
    <div ref={root} className="experience" data-motion={reduced ? 'reduced' : 'full'}>
      <Stage ref={stage} state={state} index={active} detail={detail} step={step} workspace={workspace}
        intro={playing} reduced={reduced} onReady={onReady} />
      <div className="guides" aria-hidden><i /><i /><i /><i /></div>
      <main inert={playing} ref={main}>
        {(!playing || revealed) && <Portfolio detail={detail} onDetail={setDetail} reduced={reduced}
          next={() => go(1)} step={step} onStep={setStep} workspace={workspace}
          shift={direction => setWorkspace(value => value + direction)} />}
      </main>
      {playing && <IntroCutscene key={run} playback={playback} stage={stage} state={state} frame={root}
        onFinish={finish} onReduce={reduceMotion} onReveal={() => setRevealed(true)} ready={ready} />}
      {!playing && !reduced && active === 2 && <DiagonalShutter />}
      <Controls playback={playback} active={active} playing={playing} reduced={reduced}
        toggle={toggle} replay={replay} go={go} />
    </div>
  )
}
