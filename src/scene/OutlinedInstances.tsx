import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, EdgesGeometry, InstancedMesh,
  Object3D, Vector3,
} from 'three'

interface Props {
  count: number
  shape?: () => BufferGeometry
  children: ReactNode
  update: (object: Object3D, index: number) => void
  line?: string
  highlight?: number
}

const box = () => new BoxGeometry()

// Batch all transformed EdgesGeometry segments into a second, shared draw.
export function OutlinedInstances({ count, shape = box, children, update, line = '#f2f2f0', highlight }: Props) {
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
  useLayoutEffect(() => {
    if (!palette || !colors.current) return
    const ink = new Color()
    for (let i = 0; i < count; i++) {
      ink.set(i === highlight ? '#e8f000' : line)
      for (let v = 0; v < source.count; v++) ink.toArray(palette, 3 * (i * source.count + v))
    }
    colors.current.needsUpdate = true
  }, [palette, count, highlight, line, source])

  useFrame(() => {
    for (let parent = mesh.current!.parent; parent; parent = parent.parent) {
      if (!parent.visible) return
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
        <lineBasicMaterial color={palette ? '#ffffff' : line} vertexColors={hasHighlight} />
      </lineSegments>
    </>
  )
}
