import { useRef, useState, type RefObject } from 'react'
import { gsap, ScrollTrigger, useGSAP, useScroll } from './gsapSetup'
import { Color } from 'three'
import { chapters, type SceneState } from '../scene/state'

export function useChapterTheme(
  scope: RefObject<HTMLElement | null>, state: SceneState, index: number, reduced: boolean, intro: boolean,
) {
  useGSAP(() => {
    const { style } = scope.current!
    const [id, , color] = chapters[index]
    const start = state.accent.clone()
    const wash = state.tint.clone()
    const accent = new Color(color)
    const tint = new Color(id === 'home' || id === 'contact' ? '#151130' : '#070709')
    // Only the local playhead is reverted. Interrupted transitions retain their last paint.
    const progress = { mix: 1 }
    function paint() {
      style.setProperty('--accent', state.accent.lerpColors(start, accent, progress.mix).getStyle())
      style.setProperty('--bg-tint', state.tint.lerpColors(wash, tint, progress.mix).getStyle())
    }
    if (reduced || intro || start.equals(accent)) return paint()
    gsap.fromTo(progress, { mix: 0 }, { mix: 1, duration: 0.45, ease: 'power2.out', onUpdate: paint })
  }, { scope, dependencies: [index, reduced, intro], revertOnUpdate: true })
}

export function useChapters(
  main: RefObject<HTMLElement | null>, state: SceneState, reduced: boolean, playing: boolean,
) {
  const [index, setIndex] = useState(0)
  const { scrollTo, instance } = useScroll(main, reduced, playing)
  const syncNow = useRef<() => void>(null)

  useGSAP(() => {
    if (playing) {
      setIndex(0)
      return
    }
    const element = main.current!
    const panels = Array.from(element.querySelectorAll('section'))
    const contact = panels.length - 1
    let starts: number[] = []
    let current = -1
    function sync() {
      const y = window.scrollY
      const height = window.innerHeight
      // Phone rigs occupy the upper third of each chapter, ahead of its copy.
      const portrait = innerWidth <= 760 && height > innerWidth
      const threshold = portrait && !reduced ? 0.725 : 0.53
      const atBottom = y + height >= document.documentElement.scrollHeight - 48
      // Lenis replaces userData on the next wheel gesture or navigation.
      const jumping = instance.current?.isScrolling === 'smooth' && instance.current.userData.target === 'contact'
      let next = 0
      if (atBottom || jumping || starts[contact] <= y + height * 0.65) {
        next = contact
      } else {
        while (next + 1 < contact && starts[next + 1] <= y + height * threshold) next++
      }
      const offset = atBottom || jumping ? 0 : starts[next] - y
      const distance = height * (next === contact ? 0.65 : threshold)
      state.offset = offset
      state.approach = reduced ? 1 : 1 - 0.52 * gsap.utils.clamp(0, 1, offset / distance)
      if (current !== next) {
        current = next
        setIndex(next)
      }
    }
    function measure() {
      starts = panels.map(panel => panel.offsetTop)
      sync()
    }
    syncNow.current = sync
    measure()
    let disposed = false
    let frame = 0
    function refresh() {
      if (disposed || frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        measure()
        if (!reduced) ScrollTrigger.refresh()
      })
    }
    const observer = new ResizeObserver(refresh)
    observer.observe(element)
    document.fonts.ready.then(refresh)
    window.addEventListener('resize', refresh)
    function cleanup() {
      disposed = true
      syncNow.current = null
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', refresh)
      window.removeEventListener('scroll', sync)
    }
    if (reduced) {
      window.addEventListener('scroll', sync, { passive: true })
      return cleanup
    }
    // One full-length trigger keeps the camera in sync even between text reveals.
    gsap.timeline({ scrollTrigger: {
      trigger: element, start: 'top top', end: 'max',
      onUpdate: sync, onRefresh: measure,
    } })
    panels.forEach((panel, i) => {
      const copy = panel.querySelector('.copy')
      if (!copy || i === 0) return
      gsap.timeline({ scrollTrigger: {
        trigger: panel, start: i === contact ? 'top 65%' : 'top 95%',
        end: 'clamp(top 16%)', scrub: true, invalidateOnRefresh: true,
      } }).from(copy, {
        yPercent: 9, autoAlpha: 0, skewX: -16, scaleY: 0.84,
        scaleX: () => innerWidth <= 760 ? 0.72 : 1.06,
        ease: 'expo.out', duration: 0.76,
      })
    })
    return cleanup
  }, { scope: main, dependencies: [playing, reduced], revertOnUpdate: true })

  useGSAP(() => {
    state.entry = 1
    if (playing || reduced || index === 0) return
    gsap.fromTo(state, { entry: 0 }, {
      entry: 1, duration: index === 3 ? 0.95 : 0.64,
      ease: index === 3 ? 'power2.out' : 'expo.out',
    })
  }, { scope: main, dependencies: [playing, reduced, index], revertOnUpdate: true })
  function navigate(target: HTMLElement | number, immediate = false) {
    scrollTo(target, immediate)
    syncNow.current?.()
  }
  return { active: playing ? 0 : index, navigate }
}
