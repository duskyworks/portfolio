import { useRef, type RefObject } from 'react'
import { gsap, useGSAP } from '../motion/gsapSetup'
import { closed, open, triggerImpactFlash } from '../motion/primitives'
import type { SceneState, StageControls } from '../scene/state'

interface Props {
  state: SceneState
  stage: RefObject<StageControls | null>
  frame: RefObject<HTMLDivElement | null>
  onFinish: () => void
  onReveal: () => void
  ready: boolean
}

const montage = ['SYSTEMS', 'MESHES', 'GRAPHS', 'WORLDS']
const durations = [0.18, 0.14, 0.11, 0.085]

export function IntroCutscene({ state, stage, frame, onFinish, onReveal, ready }: Props) {
  const scope = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (!ready) return
    const { shot } = state
    let cancelFlash: (() => void) | undefined
    const master = gsap.timeline({ onComplete: onFinish, defaults: { ease: 'expo.out' } })
    master.addLabel('calibration', 0)
      .to(shot, { rings: 1, spin: 2.4, duration: 0.5 }, 0)
      .from('.init span', { y: 14, autoAlpha: 0, duration: 0.32, stagger: 0.06 }, 0)
      .set('.init', { autoAlpha: 0 }, 0.5)
      .addLabel('bloom', 0.5)
      .set(shot, { flower: 1 }, 'bloom')
      .to(shot, { bloom: 1, duration: 0.22, ease: 'back.out(1.8)' }, 'bloom')
      .to(shot, { twist: Math.PI / 2, duration: 0.42 }, 'bloom')
      .to(shot, { roll: -Math.PI / 30, spin: 3.4, duration: 0.48 }, 'bloom')
      .to(shot, { shatter: 1, field: 1, duration: 0.29, ease: 'power3.in' }, '-=0.15')
      .set(shot, { flower: 0 }, 1.13)
      .to(shot, { roll: 0.09, rings: 1.16, spin: 4.25, duration: 0.56 }, 1.18)

    // Each incoming word overlaps the outgoing diagonal mask by 50 ms.
    const cuts = gsap.timeline()
    scope.current!.querySelectorAll<HTMLElement>('.beat').forEach((word, i) => {
      const duration = durations[i]
      cuts.fromTo(word, {
        clipPath: 'polygon(-25% 0,0 0,-25% 100%,-50% 100%)',
        xPercent: 14, skewX: -18, scaleY: 1.32, scaleX: 0.78,
      }, {
        clipPath: closed, xPercent: 0, skewX: 0, scaleY: 1, scaleX: 1, duration,
      }, i ? '-=0.05' : 0)
      if (i < montage.length - 1) cuts.to(word, { clipPath: open, duration: 0.05, ease: 'none' })
    })
    master.add(cuts, 1.2)
      .set('.beat', { autoAlpha: 0 }, 1.85)
      .addLabel('impact', 1.85)
      .to(shot, { fov: 45, duration: 0.04, ease: 'steps(1)' }, 1.81)
      .call(() => {
        cancelFlash = triggerImpactFlash(frame.current!)
        stage.current?.spikeChromaticAberration()
      }, [], 'impact')
      .to(shot, { fov: 74, roll: 0, slabs: 1, duration: 0.1 }, 'impact')
      .addLabel('breach', 1.95)
      .to(shot, { part: 1, duration: 0.61, ease: 'power2.inOut' }, 'breach')
      .to(shot, { travel: 9, duration: 0.7, ease: 'power3.in' }, 'breach')
      .fromTo('.breach', { clipPath: 'polygon(-25% 0,0 0,-25% 100%,-50% 100%)' },
        { clipPath: closed, ease: 'power2.in', duration: 0.2 }, '-=0.18')
      .set(shot, { reveal: 1, roll: 0, part: 0, rings: 1, travel: 0, fov: 48, spin: 0 }, 2.67)
      .call(onReveal, [], 2.67)
      .to('.breach', { clipPath: open, duration: 0.48 }, 2.67)
      .to('.progress', { scaleX: 1, duration: 3.15, ease: 'none' }, 0)
    return () => cancelFlash?.()
  }, { scope, dependencies: [ready], revertOnUpdate: true })

  return (
    <div className="cutscene" ref={scope} aria-hidden>
      <div className="init ui"><span>Calibrating</span><span className="coordinates">19.0760° N</span></div>
      <div className="montage difference">
        {montage.map(word => <b className="beat display" key={word}>{word}</b>)}
      </div>
      <div className="breach shutter" />
      <div className="progress" />
    </div>
  )
}
