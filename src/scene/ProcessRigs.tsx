import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  BufferAttribute, BufferGeometry, Color, EdgesGeometry, Group, IcosahedronGeometry,
  InstancedMesh, LineBasicMaterial, MathUtils, Object3D, OctahedronGeometry,
  TorusKnotGeometry, Vector3,
} from 'three'
import { OutlinedInstances } from './OutlinedInstances'
import { meshDetail, workspaceCount, workspaceIndex, type PipelineStep, type SceneState } from './state'

type Props = { state: SceneState }

// Orthographic image of the same sample. Retain a small depth range for occlusion.
const inputVertex = `
varying vec3 surface;
void main() {
  surface = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, position.z * .03, 1.);
}`
const inputFragment = `
varying vec3 surface;
void main() {
  float value = max(dot(normalize(surface), normalize(vec3(-.4, .8, .5))), 0.);
  gl_FragColor = vec4(vec3(.026 + value * .77), 1.);
  #include <colorspace_fragment>
}`

export function MeshPipeline({ state, detail, step }: Props & { detail: number, step: PipelineStep }) {
  const root = useRef<Group>(null)
  const wire = useRef<LineBasicMaterial>(null)
  const input = step === '2D Input'
  const reconstruct = step === 'Reconstruct'
  const level = step === 'Optimize' ? detail : 0
  const { geometry, cloud, cage, shade } = useMemo(() => {
    const { tubular, radial } = meshDetail(level)
    const geometry = new TorusKnotGeometry(1.45, 0.51, tubular, radial, 2, 3)
    // Display every fifth isoline on the real mesh to avoid subpixel line saturation.
    const cage = new BufferGeometry()
    const cloud = new BufferGeometry()
    cloud.setAttribute('position', geometry.getAttribute('position'))
    const edges: number[] = []
    for (let i = 0; i < tubular; i++) {
      for (let j = 0; j < radial; j++) {
        const v = i * (radial + 1) + j
        if (i % 5 === 0) edges.push(v, v + 1)
        if (j % 5 === 0) edges.push(v, v + radial + 1)
      }
    }
    cage.setAttribute('position', geometry.getAttribute('position'))
    cage.setIndex(edges)
    const shade = new Color('#84848a').lerp(new Color('#070709'), level / 10)
    return { geometry, cloud, cage, shade }
  }, [level])
  useEffect(() => () => {
    cage.dispose()
    cloud.dispose()
    geometry.dispose()
  }, [geometry, cloud, cage])
  useFrame(() => {
    wire.current?.color.copy(state.accent)
    if (input) {
      root.current!.rotation.set(0, 0, -0.09 * (1 - state.entry))
      return
    }
    root.current!.rotation.set(0.45 + Math.sin(state.time * 0.25) * 0.32,
      state.time * 0.18 + (1 - state.entry) * 1.4, -0.42)
  })
  return (
    <group ref={root}>
      {input && <>
        <OutlinedInstances count={1} accent={state.accent} update={part => {
          part.position.set(0, 0, -0.17)
          part.scale.set(5.72, 5.5, 0.03)
        }}>
          <meshBasicMaterial color="#161619" />
        </OutlinedInstances>
        <mesh geometry={geometry} position-x={-0.28} scale={0.92}>
          <shaderMaterial vertexShader={inputVertex} fragmentShader={inputFragment} />
        </mesh>
      </>}
      {reconstruct && <points geometry={cloud}>
        <pointsMaterial color="#f2f2f0" size={0.011} transparent opacity={0.62} />
      </points>}
      {!input && <>
        <mesh geometry={geometry}>
          <meshStandardMaterial color={reconstruct ? '#070709' : shade} roughness={0.59} metalness={0.3}
            polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
        </mesh>
        <lineSegments geometry={cage}>
          <lineBasicMaterial ref={wire}
            transparent opacity={reconstruct ? 0.13 : 0.14 + level * 0.079} depthWrite={false} />
        </lineSegments>
      </>}
    </group>
  )
}

const count = 48
const nodes = Array.from({ length: count }, (_, i) => {
  const a = (i % 8 + Math.floor(i / 8) * 0.32) * Math.PI / 4
  const r = 1.3 + Math.sin(Math.floor(i / 8) * Math.PI / 5) * 0.72
  return {
    start: new Vector3(Math.cos(i * 4) * 4.8, Math.sin(i * 7) * 4.7, Math.sin(i * 11) * 3.2),
    end: new Vector3(Math.cos(a) * r, (Math.floor(i / 8) - 2.5) * 0.78, Math.sin(a) * r),
  }
})
const links = nodes.flatMap((_, i) => {
  const next = i % 8 === 7 ? i - 7 : i + 1
  return i < 40 ? [i, next, i, i + 8, i, next + 8] : [i, next]
})

export function Constellation({ state }: Props) {
  const root = useRef<Group>(null)
  const mesh = useRef<InstancedMesh>(null)
  const lines = useRef<BufferAttribute>(null)
  const { graph, part, positions, ink } = useMemo(() => ({
    graph: nodes.map(() => new Vector3()), part: new Object3D(),
    positions: new Float32Array(links.length * 3), ink: new Color('#46464d'),
  }), [])
  useFrame(() => {
    const { time, entry, approach } = state
    root.current!.rotation.set(0.31, time * 0.24, -0.35)
    nodes.forEach(({ start, end }, i) => {
      const v = graph[i].lerpVectors(start, end, entry * approach)
      v.y += Math.sin(i * 1.45 + time * 0.8) * 0.14
      v.x += Math.cos(i + time) * 0.09
      part.position.copy(v)
      part.rotation.set(i, i + time * 0.5, 0.15)
      part.scale.setScalar(i % 7 ? 0.104 : 0.18)
      part.updateMatrix()
      mesh.current!.setMatrixAt(i, part.matrix)
      mesh.current!.setColorAt(i, i % 13 === 0 ? state.accent : ink)
    })
    mesh.current!.instanceMatrix.needsUpdate = true
    mesh.current!.instanceColor!.needsUpdate = true
    links.forEach((node, i) => graph[node].toArray(positions, i * 3))
    lines.current!.needsUpdate = true
  })
  return (
    <group ref={root}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <octahedronGeometry />
        <meshStandardMaterial flatShading roughness={0.65} />
      </instancedMesh>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute ref={lines} attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#f2f2f0" transparent opacity={0.64} />
      </lineSegments>
    </group>
  )
}

const tiles = Array.from({ length: 40 }, (_, i) => {
  const x = i % 8 - 3.5, z = Math.floor(i / 8) - 2
  return {
    x: x * 0.53, z: z * 0.55, delay: (x + z + 5.5) / 21,
    height: 0.23 + (1 - Math.abs(x) / 4.5) * (1.42 + Math.sin(i * 17) * 1.28),
  }
})

// Derive floor spacing from actual instance height so the reveals uncover
// fixed-size facade details as the towers rise.
const towerVertex = `
varying vec2 panel;
varying vec3 side;
flat out float tile;
void main() {
  side = normal;
  tile = float(gl_InstanceID);
  panel = vec2(uv.x, uv.y * length(instanceMatrix[1].xyz));
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
}`
const towerFragment = `
varying vec2 panel;
varying vec3 side;
flat in float tile;
uniform vec3 uAccent;
void main() {
  float x = panel.x;
  float y = panel.y;
  float ink = side.x > .5 ? .017 : .006;
  vec3 tone = vec3(ink) * (.62 + .35 * y);
  if (side.y > .5) tone = vec3(.083 + .025 * mod(tile, 4.));
  else if (x > .1 && x < .9 && y > .13) {
    if (mod(tile, 3.) == 0. && fract(x * 7.) < .14) tone += .047;
    if (mod(tile, 3.) == 1. && fract(y * 7.) < .11) tone += .062;
    if (mod(tile, 13.) == 0. && x < .19) tone = uAccent;
  }
  gl_FragColor = vec4(tone, 1.);
  #include <colorspace_fragment>
}`

export function City({ state }: Props) {
  const root = useRef<Group>(null)
  useFrame(() => {
    root.current!.rotation.set(0.58, -0.74 + Math.sin(state.time * 0.24) * 0.11, 0)
  })
  return (
    <group ref={root} position-y={-0.65}>
      <mesh position-y={-0.065}>
        <boxGeometry args={[4.52, 0.13, 3.04]} />
        <meshStandardMaterial color="#38383f" />
      </mesh>
      <OutlinedInstances count={40} update={(part, i) => {
        const { x, z, height, delay } = tiles[i]
        const rise = MathUtils.smoothstep(state.entry * state.approach, delay, delay + 0.46)
        const h = 0.012 + height * rise
        part.position.set(x, h / 2, z)
        part.scale.set(0.46, h, 0.48)
      }}>
        <shaderMaterial uniforms={{ uAccent: { value: state.accent } }} vertexShader={towerVertex} fragmentShader={towerFragment} />
      </OutlinedInstances>
    </group>
  )
}

// Coordinates are local to each slab. All five drawings share a line buffer.
function workspaceDrawing(index: number) {
  const lines: number[] = []
  function segment(x: number, y: number, u: number, v: number) {
    lines.push(x, y, 0.57, u, v, 0.57)
  }
  function rectangle(x: number, y: number, w: number, h: number) {
    segment(x, y, x + w, y)
    segment(x + w, y, x + w, y + h)
    segment(x + w, y + h, x, y + h)
    segment(x, y + h, x, y)
  }

  switch (index) {
    case 0: // Code
      rectangle(-0.42, -0.4, 0.2, 0.8)
      rectangle(-0.17, -0.4, 0.59, 0.19)
      rectangle(-0.17, -0.17, 0.59, 0.57)
      for (let row = 0; row < 7; row++) {
        const y = 0.34 - row * 0.07
        const x = -0.11 + (row % 3) * 0.035
        segment(x, y, 0.35 - row % 4 * 0.07, y)
        segment(-0.38, y, -0.27, y)
      }
      break
    case 1: { // 3D Viewport
      const model = new IcosahedronGeometry(0.4)
      const edges = new EdgesGeometry(model)
      const source = edges.getAttribute('position').array
      model.dispose()
      edges.dispose()
      return source
    }
    case 2: // Shell
      for (const [i, width] of [0.48, 0.77, 0.58, 0.68, 0.23, 0.8, 0.52, 0.36].entries()) {
        rectangle(-0.4, 0.32 - i * 0.095, width, 0.024)
      }
      break
    case 3: // Shaders
      for (let j = 0; j <= 10; j++) {
        for (let i = 0; i <= 16; i++) {
          if (i < 16) segment(i, j, i + 1, j)
          if (j < 10) segment(i, j, i, j + 1)
        }
      }
      break
    case 4: // Build
      for (let i = 0; i < 5; i++) {
        const y = -0.24 + 0.13 * i
        const w = 0.41 - 0.042 * i
        for (const sign of [-1, 1]) {
          const edge = sign * w
          segment(0, y + 0.105, edge, y)
          segment(edge, y, 0, y - 0.105)
          segment(edge, y, edge, y - 0.055)
          segment(edge, y - 0.055, 0, y - 0.16)
        }
        segment(0, y - 0.105, 0, y - 0.16)
      }
  }
  return new Float32Array(lines)
}

export function TilingCompositorRig({ state, workspace, reduced }: Props & {
  workspace: number, reduced: boolean
}) {
  const invalidate = useThree(s => s.invalidate)
  useEffect(() => { if (reduced) invalidate() }, [reduced, workspace, invalidate])
  const root = useRef<Group>(null)
  const vertices = useRef<BufferAttribute>(null)
  const { panels, ink, point, rotation } = useMemo(() => {
    const panels = Array.from({ length: workspaceCount }, (_, i) => ({
      model: new Object3D(), drawing: workspaceDrawing(i),
    }))
    const length = panels.reduce((sum, panel) => sum + panel.drawing.length, 0)
    return { panels, ink: new Float32Array(length), point: new Vector3(), rotation: new Object3D() }
  }, [])

  // Keep the active tile centered. The outer tile folds away as it wraps.
  useFrame(({ size }) => {
    const entry = reduced ? 1 : state.entry * state.approach
    const slot = reduced ? workspace : state.slot
    const half = workspaceCount / 2
    root.current!.scale.setScalar(size.width <= 760 && size.height > size.width ? 0.96 : 0.81)
    root.current!.rotation.set(-0.13, -0.18 + 0.055 * Math.sin(state.time * 0.6), 0.04)
    rotation.rotation.set(0.5, state.time * 0.68, 0.34)
    let cursor = 0
    panels.forEach(({ model, drawing }, i) => {
      const d = workspaceIndex(i - slot + half) - half
      const distance = Math.abs(d)
      const center = Math.max(0, 1 - distance)
      const fold = 1 - MathUtils.smoothstep(distance, 2, half)
      const x = 2.05 * Math.min(1, distance) + 1.14 * Math.max(0, distance - 1)
      model.position.set(Math.sign(d) * x, -0.16 * distance, 0.52 - distance * 0.53)
      model.rotation.y = Math.sign(d) * Math.min(1, distance) * 0.37
      model.scale.set((1.26 + center * 1.32) * fold, 3.9 - 0.5 * distance, 0.045)
      model.position.x += (1 - entry) * 4.2
      model.updateMatrix()
      for (let v = 0; v < drawing.length; v += 3) {
        point.fromArray(drawing, v)
        if (i === 1) {
          point.applyQuaternion(rotation.quaternion)
          point.set(point.x, point.y * model.scale.x / model.scale.y, 0.57)
        } else if (i === 3) {
          const { x, y } = point
          const wave = Math.sin(x * 0.48 + y * 0.32 + state.time * 1.8)
          point.set((x - 8) * 0.047 + (y - 5) * 0.012, (y - 5) * 0.047 + wave * 0.11, 0.57)
        }
        point.applyMatrix4(model.matrix).toArray(ink, cursor)
        cursor += 3
      }
    })
    vertices.current!.needsUpdate = true
  }, -0.5)

  return (
    <group ref={root}>
      <OutlinedInstances count={workspaceCount} accent={state.accent} highlight={workspaceIndex(workspace)} update={(part, i) => {
        const { model } = panels[i]
        part.position.copy(model.position)
        part.rotation.copy(model.rotation)
        part.scale.copy(model.scale)
      }}>
        <meshStandardMaterial color="#070709" roughness={1} />
      </OutlinedInstances>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute ref={vertices} attach="attributes-position" args={[ink, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#f2f2f0" />
      </lineSegments>
    </group>
  )
}

// Trace each octahedron with a band of fine contours. The two shells rotate independently.
function coreContours() {
  const shape = new OctahedronGeometry()
  const edges = new EdgesGeometry(shape)
  const source = edges.getAttribute('position')
  const lines = new Float32Array(source.count * 3 * 6)
  const vertex = new Vector3()
  for (let layer = 0; layer < 6; layer++) {
    for (let i = 0; i < source.count; i++) {
      vertex.fromBufferAttribute(source, i).multiplyScalar(1 - layer * 0.037)
        .toArray(lines, (layer * source.count + i) * 3)
    }
  }
  edges.dispose()
  shape.dispose()
  return lines
}

export function InterlockingCore({ state }: Props) {
  const outer = useRef<Group>(null)
  const inner = useRef<Group>(null)
  const material = useRef<LineBasicMaterial>(null)
  const contours = useMemo(coreContours, [])
  useFrame(() => {
    const turn = state.time * 0.22 + (1 - state.entry * state.approach) * 1.6
    outer.current!.rotation.set(0.42, turn, 0.28)
    inner.current!.rotation.set(-0.42, -turn, 0.84)
    material.current!.color.copy(state.accent)
  })
  return (
    <group>
      <group ref={outer} scale={2.94}>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[contours, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#f2f2f0" transparent opacity={0.72} />
        </lineSegments>
      </group>
      <group ref={inner} scale={2.26}>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[contours, 3]} />
          </bufferGeometry>
          <lineBasicMaterial ref={material} />
        </lineSegments>
        <mesh scale={0.43}>
          <octahedronGeometry />
          <meshStandardMaterial color="#41414b" flatShading />
        </mesh>
      </group>
    </group>
  )
}

export function Tracking({ state, hud }: Props & { hud: RefObject<HTMLDivElement | null> }) {
  const root = useRef<Group>(null)
  const { blocks, corner } = useMemo(() => ({
    blocks: [new Object3D(), new Object3D(), new Object3D()], corner: new Vector3(),
  }), [])
  useFrame(({ camera, size }) => {
    const t = state.time
    root.current!.updateWorldMatrix(true, false)
    blocks.forEach((part, i) => {
      const n = i - 1
      part.position.set(n * 1.59 + 0.22 * Math.sin(t + i),
        0.74 * Math.cos(t * 0.72 + i * 2.14), 0.42 * Math.sin(t + n))
      part.rotation.set(0.33, t * 0.37 + i, n * 0.17)
      part.scale.set(0.85, i === 1 ? 1.75 : 1.02, 0.85)
      part.updateMatrix()
      const label = hud.current?.children[i] as HTMLElement | undefined
      if (!label) return
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
      for (let k = 0; k < 8; k++) {
        corner.set(k & 1 ? 0.5 : -0.5, k & 2 ? 0.5 : -0.5, k & 4 ? 0.5 : -0.5)
          .applyMatrix4(part.matrix).applyMatrix4(root.current!.matrixWorld).project(camera)
        const x = (corner.x + 1) * 0.5 * size.width
        const y = (1 - corner.y) * 0.5 * size.height
        left = Math.min(left, x)
        right = Math.max(right, x)
        top = Math.min(top, y)
        bottom = Math.max(bottom, y)
      }
      const pad = 5 + (1 - state.entry) * 62
      label.style.transform = `translate3d(${left - pad}px,${top - pad}px,0)`
      const caption = label.children[4] as HTMLElement
      const center = (right - left) / 2 + pad
      const baseline = i === 1 ? bottom - top + 2 * pad + 8 : -21
      caption.style.transform = `translate(calc(${center}px - 50%),${baseline}px)`
      for (let j = 0; j < 4; j++) {
        const mark = label.children[j] as HTMLElement
        mark.style.transform = `translate(${j & 1 ? right - left + 2 * pad : 0}px,${j & 2 ? bottom - top + 2 * pad : 0}px)`
      }
    })
  }, -0.5)

  return (
    <group ref={root}>
      <OutlinedInstances count={3} accent={state.accent} highlight={1} update={(part, i) => {
        part.position.copy(blocks[i].position)
        part.rotation.copy(blocks[i].rotation)
        part.scale.copy(blocks[i].scale)
      }}>
        <meshStandardMaterial color="#343438" />
      </OutlinedInstances>
    </group>
  )
}
