import { Color } from 'three'

const mauve = '#C49BFF'
export const chapters = [
  ['home', 'Rehan Shaikh', mauve],
  ['openmesh', 'Image-to-3D studio', '#2EE6A6'],
  ['hyades', 'Knowledge graph', '#E86F4A'],
  ['amanah', 'City architecture', '#E8B04B'],
  ['arch', 'System environment', '#4CB8F5'],
  ['experience', 'Optical tracking', '#F24C6A'],
  ['skills', 'Technical stack', '#8B7BFF'],
  ['contact', 'Get in touch', mauve],
] as const

export const pipeline = ['2D Input', 'Reconstruct', 'Optimize'] as const
export type PipelineStep = typeof pipeline[number]
export const workspaces = ['Code', '3D Viewport', 'Shell', 'Shaders', 'Build'] as const
export const workspaceCount = workspaces.length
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
    accent: new Color(mauve),
    tint: new Color('#151130'),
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
