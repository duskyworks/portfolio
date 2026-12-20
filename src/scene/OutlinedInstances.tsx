import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, EdgesGeometry, InstancedMesh, LineBasicMaterial,
  Object3D, Vector3,
} from 'three'

interface Props {
  count: number
  shape?: () => BufferGeometry
  children: ReactNode
  update: (object: Object3D, index: number) => void
  accent?: Color
  line?: string
  highlight?: number
}

const box = () => new BoxGeometry()

// Batch all transformed EdgesGeometry segments into a second, shared draw.
export function OutlinedInstances({ count, shape = box, children, update, accent, line = '#f2f2f0', highlight }: Props) {
  const mesh = useRef<InstancedMesh>(null)
  const positions = useRef<BufferAttribute>(null)
  const colors = useRef<BufferAttribute>(null)
  const { source, array, part, point, geometry } = useMemo(() => {
    const geometry = shape()
    const edges = new EdgesGeometry(geometry, 2)
    const source = edges.getAttribute('position')
    const array = new Float32Array(count * source.count * 3)
    edges.dispose()
    return { source, array, part: new Object3D(), point: new Vector3(), geometry }
  }, [shape, count])
  useEffect(() => () => geometry.dispose(), [geometry])
  const hasHighlight = highlight !== undefined
  const palette = useMemo(() => hasHighlight ? new Float32Array(array.length) : null, [array, hasHighlight])
  const base = useMemo(() => new Color(line), [line])
  const last = useMemo(() => new Color(-1, -1, -1), [palette, highlight, base])
  const material = useRef<LineBasicMaterial>(null)

  useFrame(() => {
    for (let parent = mesh.current!.parent; parent; parent = parent.parent) {
      if (!parent.visible) return
    }
    if (accent && !last.equals(accent)) {
      last.copy(accent)
      if (palette && colors.current) {
        for (let i = 0; i < count; i++) {
          const ink = i === highlight ? accent : base
          for (let v = 0; v < source.count; v++) ink.toArray(palette, 3 * (i * source.count + v))
        }
        colors.current.needsUpdate = true
      } else {
        material.current!.color.copy(accent)
      }
    }
    for (let i = 0; i < count; i++) {
      update(part, i)
      part.updateMatrix()
      mesh.current!.setMatrixAt(i, part.matrix)
      for (let v = 0; v < source.count; v++) {
        point.fromBufferAttribute(source, v).applyMatrix4(part.matrix)
          .toArray(array, 3 * (i * source.count + v))
      }
    }
    positions.current!.needsUpdate = true
    mesh.current!.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
        {children}
      </instancedMesh>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute ref={positions} attach="attributes-position" args={[array, 3]} />
          {palette && <bufferAttribute ref={colors} attach="attributes-color" args={[palette, 3]} />}
        </bufferGeometry>
        <lineBasicMaterial ref={material} color={palette ? '#ffffff' : line} vertexColors={hasHighlight} />
      </lineSegments>
    </>
  )
}
