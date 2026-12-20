export const chapters = [
  ['home', 'Monolith'],
  ['openmesh', 'Image-to-3D Studio'],
  ['hyades', 'Knowledge constellation'],
  ['amanah', 'City architecture'],
  ['arch', 'System environment'],
  ['experience', 'Optical tracking'],
  ['contact', 'Bloom'],
] as const

export const pipeline = ['2D Input', 'Reconstruct', 'Optimize'] as const
export type PipelineStep = typeof pipeline[number]
export const workspaceCount = 5
export const workspaceIndex = (slot: number) => ((slot % workspaceCount) + workspaceCount) % workspaceCount
export const numberLabel = (value: number) => String(value).padStart(2, '0')

export function initialShot() {
  return {
    rings: 3, spin: 0, bloom: 0, shatter: 0, twist: 0, flower: 0,
    slabs: 0, part: 0, field: 0, roll: 0, fov: 48, travel: 0, reveal: 0,
  }
}

export function createScene() {
  return {
    shot: initialShot(),
    entry: 1, approach: 1, offset: 0, chromatic: 0, time: 0,
    slot: 0, tilt: 0,
  }
}
export type SceneState = ReturnType<typeof createScene>
export type StageControls = { spikeChromaticAberration: () => void }

export function meshDetail(value: number) {
  const radial = 100
  const tubular = 500 - 25 * value
  return { radial, tubular, vertices: (radial + 1) * (tubular + 1), triangles: 2 * radial * tubular }
}
