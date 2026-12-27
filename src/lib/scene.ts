import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from './motion'
import { quiet, saver, weak } from './device'
import type { Scene3 } from '../stage/kit'

/** Mika steps aside while someone is playing or speaking. */
export const usePlaying = (on: boolean) => useEffect(() => { document.body.classList.toggle('playing', on); return () => document.body.classList.remove('playing') }, [on])

/** Loads a 3D scene when it is near the screen, runs it only while it is visible, and cleans up after.
 *  With `ask`, or on a slow connection, nothing is downloaded until load() is called. */
export function useScene<T extends Scene3>(load: () => Promise<{ default: new (c: HTMLCanvasElement) => T }>, ready?: (s: T) => void, ask = false) {
  const cv = useRef<HTMLCanvasElement>(null), scene = useRef<T | null>(null), [st, setSt] = useState<'idle' | 'wait' | 'on' | 'off'>(ask || saver() ? 'idle' : 'wait'), rd = useRef(ready), ld = useRef(load), go = useRef(() => {})
  rd.current = ready
  useEffect(() => {
    let dead = false, asked = false, seen = false, s: T | undefined, acc = 0
    const get = () => ld.current().catch(() => new Promise<void>(r => setTimeout(r, 2500)).then(() => ld.current()))
    const tick = (_: number, d: number) => { acc += d; if (!s || !seen || document.hidden || (weak() && acc < 30)) return; s.frame(Math.min(0.07, acc / 1000)); acc = 0 }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }, { rootMargin: '120px' })
    go.current = () => {
      if (asked || dead) return
      asked = true; early.disconnect(); setSt('wait')
      get().then(async m => { await quiet(); if (dead) return; s = new m.default(cv.current!); s.start(); await s.prepare(); if (dead) return; scene.current = s; rd.current?.(s); s.frame(0.001); gsap.ticker.add(tick); setSt('on') }).catch(() => { if (!dead) setSt('off') })
    }
    // load and prepare it well before it scrolls into view
    const early = new IntersectionObserver(([e]) => { if (e.isIntersecting) go.current() }, { rootMargin: '900px' })
    io.observe(cv.current!); if (!ask && !saver()) early.observe(cv.current!)
    return () => { dead = true; io.disconnect(); early.disconnect(); gsap.ticker.remove(tick); s?.dispose(); scene.current = null }
  }, [])
  return [cv, scene, st, useCallback(() => go.current(), [])] as const
}
