import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial } from 'three'
import { OutlinedInstances } from './OutlinedInstances'
import type { SceneState } from './state'

// A raised spine with three angular folds on each side.
function petal() {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute([
    0, 0, 0,
    -0.38, 0.82, 0.06, 0, 0.9, 0.34, 0.38, 0.82, 0.06,
    -0.52, 1.66, 0.22, 0, 1.83, 0.51, 0.52, 1.66, 0.22,
    -0.24, 2.22, 0.56, 0, 2.72, 0.8, 0.24, 2.22, 0.56,
  ], 3))
  geometry.setIndex([
    0,2,1, 0,3,2, 1,2,4, 2,5,4, 2,3,5, 3,6,5,
    4,5,7, 7,5,8, 5,6,9, 5,9,8,
  ])
  geometry.computeVertexNormals()
  return geometry
}

export function ProceduralFlower({ state, intro }: { state: SceneState, intro: boolean }) {
  const group = useRef<Group>(null)
  const core = useRef<Mesh<BufferGeometry, MeshStandardMaterial>>(null)
  const values = useRef({ bloom: 0, shatter: 0 })
  useFrame(() => {
    const { shot, time, entry, approach } = state
    const progress = entry * approach
    const amount = intro ? shot.flower : 1
    group.current!.visible = amount > 0.001
    if (!group.current!.visible) return
    const bloom = intro ? shot.bloom : progress * (0.97 + Math.sin(time * 0.85) * 0.035)
    const shatter = intro ? shot.shatter : (1 - progress) * 0.42
    values.current.bloom = bloom
    values.current.shatter = shatter
    group.current!.rotation.set(intro ? 0.32 : 0.46 + 0.13 * Math.sin(time * 0.36), -0.19,
      intro ? shot.twist : time * 0.095 + progress)
    group.current!.scale.setScalar(amount)
    core.current!.material.color.copy(state.accent)
    core.current!.material.emissive.copy(state.accent)
    core.current!.scale.setScalar(1 - shatter)
  }, -0.5)

  return (
    <group ref={group}>
      <OutlinedInstances count={30} accent={state.accent} shape={petal} update={(object, i) => {
        const { bloom, shatter } = values.current
        const layer = Math.floor(i / 10)
        const angle = (i + layer * 0.45) * Math.PI / 5
        const radius = 0.09 + shatter * (4 + (i % 7) * 0.83)
        object.position.set(-Math.sin(angle) * radius, Math.cos(angle) * radius,
          layer * 0.14 + shatter * (i % 5 - 2))
        object.rotation.set(1.24 - bloom * (1.47 - layer * 0.28) + shatter * i,
          0.14 + shatter * i * 0.7, angle, 'ZXY')
        object.scale.setScalar((1 - layer * 0.215) * (1 - 0.95 * shatter))
      }}>
        <meshStandardMaterial side={DoubleSide} color="#070709" flatShading roughness={1} />
      </OutlinedInstances>
      <mesh ref={core} position-z={0.59}>
        <icosahedronGeometry args={[0.235, 0]} />
        <meshStandardMaterial emissiveIntensity={0.42} flatShading />
      </mesh>
    </group>
  )
}
