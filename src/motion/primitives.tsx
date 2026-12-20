import { useRef } from 'react'
import { gsap, SplitText, useGSAP } from './gsapSetup'

type TextProps = { children: string, className?: string, reduced: boolean }

export function SnapText({ children, className = '', reduced }: TextProps) {
  const scope = useRef<HTMLSpanElement>(null)
  useGSAP(() => {
    if (reduced) return
    const split = SplitText.create(scope.current!, { type: 'chars', mask: 'chars' })
    gsap.timeline()
      .from(split.chars, {
        yPercent: 115, skewX: -16, scaleX: 0.72, scaleY: 1.35,
        duration: 0.42, stagger: 0.025, ease: 'expo.out',
      })
      .fromTo(scope.current, { scaleX: 1.12, scaleY: 0.82 },
        { scaleX: 1, scaleY: 1, duration: 0.32, ease: 'back.out(2)' }, '-=0.22')
    return () => split.revert()
  }, { scope, dependencies: [children, reduced], revertOnUpdate: true })
  return <span ref={scope} className={`snap-text ${className}`}>{children}</span>
}

export function RevealLabel({ children, className = '', reduced }: TextProps) {
  const scope = useRef<HTMLSpanElement>(null)
  useGSAP(() => {
    if (reduced) return
    gsap.from(scope.current, {
      y: 12, autoAlpha: 0, duration: 0.5, delay: 0.15, ease: 'expo.out',
    })
  }, { scope, dependencies: [children, reduced], revertOnUpdate: true })
  return <span ref={scope} className={`ui ${className}`}>{children}</span>
}

export const closed = 'polygon(-25% 0,125% 0,100% 100%,-50% 100%)'
export const open = 'polygon(125% 0,150% 0,125% 100%,100% 100%)'

// A rapid scroll reversal must not repeatedly blank the same chapter.
let nextImpact = 0
function reserveImpact() {
  const now = performance.now()
  if (now < nextImpact) return false
  nextImpact = now + 500
  return true
}

export function DiagonalShutter() {
  const scope = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const wipe = gsap.timeline({ paused: true }).fromTo(scope.current, { clipPath: closed },
      { clipPath: open, duration: 0.48, ease: 'expo.out', immediateRender: false })
    const frame = requestAnimationFrame(() => {
      if (reserveImpact()) wipe.play()
    })
    return () => cancelAnimationFrame(frame)
  }, { scope })
  return <div ref={scope} className="shutter" aria-hidden />
}

// Only the intro may invert. Reserve a single paint even on a high-refresh panel.
export function triggerImpactFlash(target: HTMLElement) {
  if (target.dataset.motion !== 'full' || !reserveImpact()) return
  let frame = 0
  const clear = () => {
    cancelAnimationFrame(frame)
    window.clearTimeout(timeout)
    target.classList.remove('impact-invert')
  }
  const timeout = window.setTimeout(clear, 60)
  frame = requestAnimationFrame(() => {
    if (target.dataset.motion !== 'full') return clear()
    target.classList.add('impact-invert')
    frame = requestAnimationFrame(clear)
  })
  return clear
}
