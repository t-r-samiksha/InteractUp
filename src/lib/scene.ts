import { useEffect, useRef, useState } from 'react'
import { gsap } from './motion'
import type { Scene3 } from '../stage/kit'

/** Mika steps aside while someone is playing or speaking. */
export const usePlaying = (on: boolean) => useEffect(() => { document.body.classList.toggle('playing', on); return () => document.body.classList.remove('playing') }, [on])

/** Loads a 3D scene when it is near the screen, runs it only while it is visible, and cleans up after. */
export function useScene<T extends Scene3>(load: () => Promise<{ default: new (c: HTMLCanvasElement) => T }>, ready?: (s: T) => void) {
  const cv = useRef<HTMLCanvasElement>(null), scene = useRef<T | null>(null), [st, setSt] = useState<'wait' | 'on' | 'off'>('wait'), rd = useRef(ready), ld = useRef(load)
  rd.current = ready
  useEffect(() => {
    let dead = false, asked = false, seen = false, s: T | undefined
    const tick = (_: number, d: number) => { if (s && seen && !document.hidden) s.frame(Math.min(0.05, d / 1000)) }
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
    }, { rootMargin: '120px' })
    // load and prepare it well before it scrolls into view
    const early = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || asked) return
      asked = true; early.disconnect()
      ld.current().then(async m => { if (dead) return; s = new m.default(cv.current!); s.start(); await s.prepare(); if (dead) return; scene.current = s; rd.current?.(s); s.frame(0.001); gsap.ticker.add(tick); setSt('on') }).catch(() => { if (!dead) setSt('off') })
    }, { rootMargin: '900px' })
    io.observe(cv.current!); early.observe(cv.current!)
    return () => { dead = true; io.disconnect(); early.disconnect(); gsap.ticker.remove(tick); s?.dispose(); scene.current = null }
  }, [])
  return [cv, scene, st] as const
}
