import { useEffect, useImperativeHandle, useRef, useState, type Ref, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction, type ChromaticAberrationEffect } from 'postprocessing'
import { Group, MathUtils, PerspectiveCamera, Vector2 } from 'three'
import { gsap, useGSAP } from '../motion/gsapSetup'
import { Monolith, Rings, Shards } from './Structures'
import { ProceduralFlower } from './ProceduralFlower'
import { City, Constellation, InterlockingCore, MeshPipeline, TilingCompositorRig, Tracking } from './ProcessRigs'
import { chapters, type PipelineStep, type SceneState, type StageControls } from './state'

type Props = {
  state: SceneState
  index: number
  intro: boolean
  reduced: boolean
  detail: number
  step: PipelineStep
  workspace: number
  onReady: () => void
}
type WorldProps = Props & { hud: RefObject<HTMLDivElement | null> }

function World({ state, index, intro, reduced, detail, step, workspace, onReady, hud }: WorldProps) {
  const chapter = chapters[index][0]
  const effect = useRef<ChromaticAberrationEffect>(null)
  const root = useRef<Group>(null)
  const ready = useRef(false)
  const [offset] = useState(() => new Vector2())
  const [pointer] = useState(() => new Vector2())
  useEffect(() => {
    if (reduced || intro || index !== 0) return
    function move(event: PointerEvent) {
      if (event.pointerType === 'mouse') pointer.set(event.clientX / innerWidth - 0.5, event.clientY / innerHeight - 0.5)
    }
    window.addEventListener('pointermove', move)
    return () => {
      pointer.set(0, 0)
      window.removeEventListener('pointermove', move)
    }
  }, [index, intro, pointer, reduced])

  // Establish view and matrices before any of the projected HUD points are sampled.
  useFrame(({ camera, size: { width, height } }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return
    if (!ready.current) {
      ready.current = true
      onReady()
    }
    const dt = Math.min(delta, 0.05)
    if (!reduced) state.time += dt
    const { shot, time } = state
    const entry = reduced || intro ? 1 : state.entry * state.approach
    const mobile = width <= 760 && height > width
    const reveal = intro ? shot.reveal : 1
    const compact = mobile && chapter === 'skills'
    const diameter = mobile
      ? Math.min(width * 0.86, height * (compact ? 0.33 : 0.375))
      : Math.min(width * 0.455, height * 0.79)
    const scale = MathUtils.lerp(Math.min(width * 0.88, height * 0.8), diameter, reveal)
    const dx = mobile ? 0 : width * 0.205 * reveal
    const scrollShift = reduced ? 0 : MathUtils.clamp(state.offset, -height * 0.22, height * 0.5)
    const dy = mobile ? ((compact ? -0.255 : -0.205) * height + scrollShift) * reveal : 0
    const drop = chapter === 'amanah' ? (1 - entry) * 3.6 : 0
    camera.position.set(0, drop, 8.5 - (intro ? shot.travel : 0))
    camera.rotation.set(-drop * 0.089, 0, intro ? shot.roll : (1 - entry) * 0.104 + state.tilt)
    const fov = intro ? shot.fov : 48 + (1 - entry) * 12
    if (camera.fov !== fov || camera.view?.offsetX !== -dx || camera.view.offsetY !== -dy
      || camera.view.fullWidth !== width || camera.view.fullHeight !== height) {
      camera.fov = fov
      camera.setViewOffset(width, height, -dx, -dy, width, height)
    }
    camera.updateMatrixWorld()
    const group = root.current!
    const unit = scale / height * 1.115
    group.scale.setScalar(unit)
    group.position.y = Math.sin(time * 0.65) * 0.054 * unit
    group.rotation.y = reduced ? 0 : MathUtils.damp(group.rotation.y, pointer.x * 0.36, 5, dt)
    group.rotation.z = reduced ? 0 : MathUtils.damp(group.rotation.z, -pointer.y * 0.16, 5, dt)
    effect.current?.offset.set(state.chromatic, state.chromatic * 0.35)
  }, -1)

  return (
    <>
      <ambientLight intensity={0.92} />
      <directionalLight position={[-3, 6, 4]} intensity={4.2} />
      <directionalLight position={[4, 2, -4]} intensity={2.8} />
      <group ref={root}>
        <Shards state={state} intro={intro} />
        {(intro || index === 0) && <>
          <Rings state={state} intro={intro} />
          <Monolith state={state} intro={intro} />
        </>}
        {(intro || chapter === 'contact') && <ProceduralFlower state={state} intro={intro} />}
        {chapter === 'openmesh' && <MeshPipeline state={state} detail={detail} step={step} />}
        {chapter === 'hyades' && <Constellation state={state} />}
        {chapter === 'amanah' && <City state={state} />}
        {chapter === 'arch' && <TilingCompositorRig state={state} workspace={workspace} reduced={reduced} />}
        {chapter === 'skills' && <InterlockingCore state={state} />}
        {chapter === 'experience' && <Tracking state={state} hud={hud} />}
      </group>
      <EffectComposer multisampling={2}>
        <ChromaticAberration ref={effect} offset={offset} />
        <Noise opacity={reduced ? 0 : 0.055} blendFunction={BlendFunction.SOFT_LIGHT} />
        <Vignette offset={0.32} darkness={0.42} />
      </EffectComposer>
    </>
  )
}

export function Stage({ ref, ...props }: Props & { ref: Ref<StageControls> }) {
  const { index, intro, reduced, state, workspace } = props
  const chapter = chapters[index][0]
  const scope = useRef<HTMLDivElement>(null)
  const hud = useRef<HTMLDivElement>(null)
  const spike = useRef<gsap.core.Tween | null>(null)
  const previous = useRef(workspace)
  useGSAP(() => {
    const start = previous.current
    state.slot = workspace
    if (reduced || chapter !== 'arch' || start === workspace) {
      previous.current = workspace
      return
    }
    const direction = Math.sign(workspace - start)
    gsap.timeline()
      .fromTo(state, { slot: start }, {
        slot: workspace, ease: 'expo.out', duration: 0.56,
        onUpdate: () => { previous.current = state.slot },
      })
      .fromTo(state, { tilt: direction * 0.044, chromatic: 0.009 },
        { tilt: 0, chromatic: 0, duration: 0.38, ease: 'expo.out' }, 0)
  }, { scope, dependencies: [chapter, workspace, reduced], revertOnUpdate: true })
  useGSAP(() => {
    if (!intro || reduced) return
    spike.current = gsap.fromTo(state, { chromatic: 0.024 }, {
      chromatic: 0, duration: 0.47, ease: 'expo.out', paused: true, immediateRender: false,
    })
    return () => {
      spike.current = null
      state.chromatic = 0
    }
  }, { scope, dependencies: [reduced, intro], revertOnUpdate: true })
  useImperativeHandle(ref, () => ({
    spikeChromaticAberration: () => { spike.current?.restart() },
  }), [])
  return (
    <div className="stage" aria-hidden ref={scope} data-rig={intro ? 'intro' : chapters[index][0]}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 8.5], fov: 48, near: 0.06, far: 40 }}
        frameloop={reduced ? 'demand' : 'always'} gl={{ antialias: false }}>
        <World {...props} hud={hud} />
      </Canvas>
      {chapter === 'experience' && <div ref={hud} className="hud ui">
        {['Track 01', 'Depth lock', 'Track 02'].map(label =>
          <div key={label}><i /><i /><i /><i /><span>{label}</span></div>)}
      </div>}
    </div>
  )
}
