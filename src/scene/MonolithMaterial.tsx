import type { Color } from 'three'

// Local mill marks and alignment strips stay attached to each moving slab.
const vertexShader = `
varying vec2 vUv;
varying vec3 plane;
flat out float slab;
void main() {
  vUv = uv;
  plane = normal;
  slab = float(gl_InstanceID);
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
}`

const fragmentShader = `
varying vec2 vUv;
varying vec3 plane;
flat in float slab;
uniform vec3 uAccent;

float noiseAt(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(.1031,.103,.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  float x = vUv.x, y = vUv.y;
  float fleck = noiseAt(floor(vUv * vec2(660., 2900.)));
  float brush = noiseAt(floor(vUv * vec2(800., 12.)));
  float grain = .68 + brush * .32 + (fleck - .5) * .65;
  float light = .015;
  bool accent = false;
  if (plane.y > .9) {
    light = .25 + .48 * (1. - y) + .18 * x;
    if (fract(x * 24.) < .12) light *= .35;
    if (min(x,1. - x) < .03) light = 1.;
  } else if (abs(plane.x) > .9) {
    light = .006 + .068 * pow(1. - x, 3.) + .09 * pow(y, 5.);
    if (fract(x * 19.) < .052) light += .025;
    if (slab == 1. && x < .12 && y > .12) accent = true;
    if (slab == 3. && x > .84 && y > .52) light += .32;
  } else if (plane.z > .9) {
    light = .008 + .10 * pow(y, 3.) + .048 * x + .026 * sin(4.5 * y + slab);
    light *= .68 + .38 * cos(slab * 3.);
    if (x < .028 || x > .973) light += .085;
    if (x > .09 && x < .91 && abs(y - .085) < .0013) light = .45;
    if (x > .09 && x < .36 && y > .047 && y < .067 && fract(x * 30.) < .35) light = .55;
    if (x > .1 && x < .21 && fract(y * 28.) < .042) light += .16;
    if (slab == 2.) {
      if (x > .73 && x < .83 && y > .17 && y < .95) accent = true;
      if (x > .26 && x < .62 && y > .86 && y < .93 && fract(x*6. - y*36.) < .48) light = .9;
    }
    if (slab == 4. && x > .12 && x < .88 && y > .21 && y < .33)
      light += step(.65, fract((x - y * 5.) * 8.)) * .28;
  }
  vec3 color = vec3(.97,.98,1.) * max(.003,light) * grain;
  if (accent) color = uAccent;
  gl_FragColor = vec4(color,1.);
  #include <colorspace_fragment>
}`

export function MonolithMaterial({ accent }: { accent: Color }) {
  return <shaderMaterial uniforms={{ uAccent: { value: accent } }} vertexShader={vertexShader} fragmentShader={fragmentShader} />
}
