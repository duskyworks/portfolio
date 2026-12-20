import { useCallback, useRef, useState, type RefObject } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { CustomEase } from 'gsap/CustomEase'
import Lenis from 'lenis'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin, CustomEase)
export { gsap, useGSAP, SplitText, ScrollTrigger }

const preference = '(prefers-reduced-motion: reduce)'
export const reducedMotion = () => window.matchMedia(preference).matches

export function useMotionRoot(scope: RefObject<HTMLElement | null>) {
  const [system, setSystem] = useState(reducedMotion)
  const [override, setOverride] = useState<boolean>()
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add({ reduce: preference, full: '(prefers-reduced-motion: no-preference)' }, ctx => {
      setSystem(Boolean(ctx.conditions?.reduce))
    })
    return () => media.revert()
  }, { scope })
  return { reduced: override ?? system, setOverride }
}

export function useScroll(scope: RefObject<HTMLElement | null>, reduced: boolean, locked: boolean) {
  const instance = useRef<Lenis | null>(null)
  useGSAP(() => {
    if (locked) {
      document.documentElement.classList.add('intro-lock')
      return () => document.documentElement.classList.remove('intro-lock')
    }
    if (reduced) return
    const lenis = new Lenis({ autoRaf: false, lerp: 0.105 })
    instance.current = lenis
    const tick = (seconds: number) => lenis.raf(seconds * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.lagSmoothing(0)
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
      instance.current = null
    }
  }, { scope, dependencies: [locked, reduced], revertOnUpdate: true })

  const scrollTo = useCallback((target: HTMLElement | number, immediate = false) => {
    if (instance.current) instance.current.scrollTo(target, {
      immediate, duration: 0.82, userData: { target: typeof target === 'number' ? undefined : target.id },
    })
    else window.scrollTo(0, typeof target === 'number' ? target : target.offsetTop)
  }, [])
  return { scrollTo, instance }
}
