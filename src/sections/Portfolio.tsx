import { HYADES_REPO_URL, OPENMESH_REPO_URL } from '../config/links'
import { RevealLabel, SnapText } from '../motion/primitives'
import { chapters, meshDetail, numberLabel, pipeline, workspaceIndex, type PipelineStep } from '../scene/state'
import { Arrow } from './Arrow'
import { EmailButton } from './EmailButton'

const count = new Intl.NumberFormat('en-US')

function DetailSlider({ value, change }: { value: number, change: (n: number) => void }) {
  const { vertices, triangles } = meshDetail(value)
  return (
    <div className="detail ui">
      <label htmlFor="detail">
        <span>High detail</span>
        <span>50K wireframe</span>
      </label>
      <input id="detail" type="range" min="0" max="10" step="1" value={value}
        aria-valuetext={`${count.format(triangles)} triangles`}
        onChange={event => change(event.currentTarget.valueAsNumber)} />
      <output htmlFor="detail">
        <span>Vertices <b>{count.format(vertices)}</b></span>
        <span>Triangles <b>{count.format(triangles)}</b></span>
      </output>
    </div>
  )
}

type Props = {
  detail: number
  onDetail: (value: number) => void
  step: PipelineStep
  onStep: (step: PipelineStep) => void
  workspace: number
  shift: (direction: number) => void
  reduced: boolean
  next: () => void
}

function Label({ index }: { index: number }) {
  return <div className="label ui"><b>{numberLabel(index)}</b> {chapters[index][1]}</div>
}

export function Portfolio({ detail, onDetail, step, onStep, workspace, shift, reduced, next }: Props) {
  return (
    <>
      <section id="home" className="hero">
        <div className="copy">
          <h1 className="display" aria-label="Rehan DuskyWorks">
            <span className="name"><SnapText reduced={reduced}>REHAN</SnapText><i aria-hidden /></span>
            <SnapText reduced={reduced}>DUSKYWORKS</SnapText>
          </h1>
          <RevealLabel className="subtitle" reduced={reduced}>AI/ML · 3D Tooling · Indie Games · Mumbai</RevealLabel>
        </div>
        <div className="baseline ui">
          <button onClick={next}>Explore work <Arrow direction="down" /></button>
          <span className="coordinates">19.0760° N &nbsp; 72.8777° E</span>
        </div>
      </section>
      <section id="openmesh">
        <div className="copy">
          <Label index={1} />
          <h2 className="display">OpenMesh<br />Studio</h2>
          <p>OpenMesh generates 3D models from one or more images. Repair the mesh, polish materials and optimize geometry for game-ready exports.</p>
          <div role="group" aria-label="Image-to-3D pipeline" className="pipeline ui">
            {pipeline.map((name, i) => (
              <button key={name} aria-pressed={step === name} onClick={() => onStep(name)}>
                <span>{numberLabel(i + 1)}</span> {name}
              </button>
            ))}
          </div>
          {step === 'Optimize' && <DetailSlider value={detail} change={onDetail} />}
          <a href={OPENMESH_REPO_URL}>View repository <Arrow /></a>
        </div>
      </section>
      <section id="hyades">
        <div className="copy">
          <Label index={2} />
          <h2 className="display">Hyades</h2>
          <p>Hyades maps relationships between notes. Its GraphRAG search follows those connections to find passages that a keyword search can miss.</p>
          <a href={HYADES_REPO_URL}>View repository <Arrow /></a>
        </div>
      </section>
      <section id="amanah">
        <div className="copy">
          <Label index={3} />
          <h2 className="display">Amanah<span>The City Builders</span></h2>
          <p>A 3D board game about building a city and managing its economy. A custom asset pipeline turns modular buildings into playable tiles.</p>
          <span className="private ui">Private build · Dec 2026 – Present</span>
        </div>
      </section>
      <section id="arch">
        <div className="copy">
          <Label index={4} />
          <h2 className="display">Arch Linux</h2>
          <p>I run Arch Linux with a custom Wayland setup. A light desktop leaves more GPU headroom for 3D work, shader development and AI workloads.</p>
          <dl className="specs system">
            <dt>Compositor</dt><dd>niri (Wayland) · Scrollable Tiling</dd>
            <dt>Shell &amp; Bar</dt><dd>Waybar · Quickshell · Fuzzel · Ghostty / Kitty</dd>
            <dt>Graphics</dt><dd>Custom GLSL Shaders · NVIDIA / Wayland Tuning</dd>
            <dt>Automation</dt><dd>Pacman · Bash · Docker · Git</dd>
          </dl>
          <div className="switcher ui" role="group" aria-label="Switch workspace">
            <button className="ghost" onClick={() => shift(-1)}><Arrow direction="left" /> Prev</button>
            <span aria-live="polite">Workspace <b>{numberLabel(workspaceIndex(workspace) + 1)}</b></span>
            <button className="ghost" onClick={() => shift(1)}>Next <Arrow direction="right" /></button>
          </div>
        </div>
      </section>
      <section id="experience">
        <div className="copy">
          <Label index={5} />
          <h2 className="display">KAF Infotech</h2>
          <div className="role ui">AI/ML Intern · May–Oct 2024 · Mumbai</div>
          <p>I built real-time vision pipelines for road hazard detection, multi-target tracking and identity verification. On Linux, I measured how changing light affected precision and recall.</p>
          <dl className="specs">
            <dt>AI &amp; Systems</dt><dd>PyTorch · Computer Vision · GraphRAG · Agentic Workflows</dd>
            <dt>Core &amp; Infra</dt><dd>Python · SQL · Docker · Git / GitHub</dd>
            <dt>3D &amp; Motion</dt><dd>Three.js · GLSL Shaders · GSAP · Image-to-3D</dd>
          </dl>
        </div>
      </section>
      <section id="contact">
        <div className="copy">
          <Label index={6} />
          <h2 className="display">Contact</h2>
          <div className="contacts">
            <a href="https://github.com/duskyworks">GitHub <Arrow /></a>
            <a href="https://linkedin.com/in/rehan-shaikh-68153a246">LinkedIn <Arrow /></a>
            <EmailButton />
          </div>
          <a className="portal" href="https://duskyworks.github.io">Enter the Pixel Alley <Arrow direction="right" /></a>
        </div>
      </section>
    </>
  )
}
