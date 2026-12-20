import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, Color, Group, InstancedMesh, LineSegments, Object3D } from 'three'
import { MonolithMaterial } from './MonolithMaterial'
import { OutlinedInstances } from './OutlinedInstances'
import type { SceneState } from './state'

type Props = { state: SceneState, intro: boolean }

const shardCount = 320

export function Shards({ state, intro }: Props) {
  const mesh = useRef<InstancedMesh>(null)
  const last = useRef(new Color())
  useLayoutEffect(() => {
    const instance = mesh.current!
    const shard = new Object3D()
    const color = new Color()
    // A repeatable distribution keeps the same field through Strict Mode remounts.
    let seed = 73
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
    for (let i = 0; i < shardCount; i++) {
      const angle = random() * Math.PI * 2
      const r = 1.9 + random() * 5
      shard.position.set(Math.cos(angle) * r, Math.sin(angle) * r, random() * 5 - 3)
      shard.rotation.set(random() * 3, random() * 3, angle)
      const scale = 0.008 + random() ** 4 * 0.036
      shard.scale.set(scale, scale * (2 + random() * 4), scale * 0.45)
      shard.updateMatrix()
      instance.setMatrixAt(i, shard.matrix)
      instance.setColorAt(i, color.set(i % 4 ? '#45454d' : '#f2f2f0'))
    }
    instance.instanceMatrix.needsUpdate = true
    instance.instanceColor!.needsUpdate = true
    instance.computeBoundingSphere()
  }, [])
  useFrame(() => {
    if (!last.current.equals(state.accent)) {
      last.current.copy(state.accent)
      for (let i = 0; i < shardCount; i += 17) mesh.current!.setColorAt(i, state.accent)
      mesh.current!.instanceColor!.needsUpdate = true
    }
    mesh.current!.visible = !intro || state.shot.field > 0.01
    mesh.current!.rotation.z = state.time * 0.039
    mesh.current!.scale.setScalar(intro ? state.shot.field : 1)
  })
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, shardCount]}>
      <tetrahedronGeometry />
      <meshBasicMaterial />
    </instancedMesh>
  )
}


const heights = [2.51, 3.86, 4.85, 4.09, 2.95]

export function Monolith({ state, intro }: Props) {
  const root = useRef<Group>(null)
  useFrame(() => {
    const { shot, time } = state
    root.current!.visible = !intro || shot.slabs > 0
    root.current!.scale.setScalar(intro ? shot.slabs : 1)
    root.current!.rotation.set(0.34 + Math.sin(time * 0.34) * 0.052,
      -0.55 + Math.sin(time * 0.28) * 0.17, -0.39, 'ZXY')
  })
  return (
    <group ref={root}>
      <OutlinedInstances count={5} update={(part, index) => {
        const i = index - 2
        const spread = intro ? state.shot.part : 0
        part.position.set(i * 0.73 + (i >= 0 ? 1 : -1) * spread * 5,
          i * 0.13 + Math.sin(state.time * 0.67 + i * 1.8) * 0.13 + i * spread * 0.45,
          -Math.abs(i) * 0.09)
        part.scale.set(0.57, heights[index], 1.25)
        part.rotation.z = i * spread * -0.11
      }}>
        <MonolithMaterial accent={state.accent} />
      </OutlinedInstances>
    </group>
  )
}

function Dial({ radius, ticks, speed, state, tilt = 0 }: {
  radius: number, ticks: number, speed: number, state: SceneState, tilt?: number
}) {
  const ref = useRef<LineSegments>(null)
  const attribute = useRef<BufferAttribute>(null)
  const last = useRef(new Color())
  const [points, colors, marks] = useMemo(() => {
    const positions: number[] = [], colors: number[] = []
    const color = new Color()
    const marks: number[] = []
    function line(a: number, b: number, r: number, s: number, ink: string) {
      positions.push(r * Math.cos(a), r * Math.sin(a), 0, s * Math.cos(b), s * Math.sin(b), 0)
      color.set(ink)
      colors.push(color.r, color.g, color.b, color.r, color.g, color.b)
    }
    const step = Math.PI * 2 / ticks
    for (let i = 0; i < ticks; i++) {
      const a = i * step
      const main = i % 12 === 0
      if (i < 12 && !tilt) marks.push(colors.length)
      line(a, a + step * (tilt ? 1 : 0.78), radius, radius, tilt ? '#9d9da3' : '#73737c')
      if (tilt) continue
      line(a, a, radius + 0.045, radius + (main ? 0.21 : i % 3 ? 0.087 : 0.13),
        main ? '#f2f2f0' : '#83838a')
      if (i % 36 < 28) line(a, a + step, radius - 0.13, radius - 0.13, '#47474e')
      if (i % 72 < 8) line(a, a + step, radius + 0.25, radius + 0.25, '#c8c8c8')
    }
    return [new Float32Array(positions), new Float32Array(colors), marks] as const
  }, [radius, ticks, tilt])
  useFrame(() => {
    if (marks.length && !last.current.equals(state.accent)) {
      last.current.copy(state.accent)
      for (const offset of marks) {
        state.accent.toArray(colors, offset)
        state.accent.toArray(colors, offset + 3)
      }
      attribute.current!.needsUpdate = true
    }
    ref.current!.rotation.z = state.time * speed + state.shot.spin * Math.sign(speed)
  })
  return (
    <group rotation={[tilt, 0, tilt ? 0.54 : 0]} rotation-order="ZXY">
      <lineSegments ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
          <bufferAttribute ref={attribute} attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <lineBasicMaterial vertexColors transparent opacity={tilt ? 0.48 : 0.85} />
      </lineSegments>
    </group>
  )
}

export function Rings({ state, intro }: Props) {
  const ref = useRef<Group>(null)
  useFrame(() => {
    ref.current!.scale.setScalar(intro ? state.shot.rings : 1)
  })
  return (
    <group ref={ref}>
      <Dial state={state} radius={3.12} ticks={240} speed={0.058} />
      <Dial state={state} radius={2.56} ticks={144} speed={-0.105} />
      <Dial state={state} radius={3.55} ticks={256} tilt={1.23} speed={0.12} />
    </group>
  )
}
